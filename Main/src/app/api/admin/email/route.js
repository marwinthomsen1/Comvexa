import {createHash} from 'node:crypto';
import {adminSession} from '@/lib/admin/server';
import {privateJSON} from '@/lib/auth/server';
import {cloudConfig,trustedWrite,readBoundedJSON} from '@/lib/auth/config';
import {allowAuthAttempt} from '@/lib/auth/rate-limit';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function POST(request){
 if(!trustedWrite(request,cloudConfig()))return privateJSON({error:'Untrusted request.'},403);
 try{
  const session=await adminSession();if(!session)return privateJSON({error:'Administrator access required.'},403);
  if(!allowAuthAttempt(`admin-email:${session.user.id}`))return privateJSON({error:'Too many messages. Please try again later.'},429);
  const {recipientId,subject,body,requestId}=await readBoundedJSON(request,16000);
  if(!uuid.test(recipientId||'')||!uuid.test(requestId||'')||typeof subject!=='string'||!subject.trim()||subject.length>150||/[\r\n]/.test(subject)||typeof body!=='string'||!body.trim()||body.length>8000)return privateJSON({error:'Check the recipient, subject and message.'},400);
  const key=process.env.RESEND_API_KEY,from=process.env.COMVEXA_EMAIL_FROM;if(!key||!from)return privateJSON({error:'Email sending is not configured. Connect Resend and a verified sender first.'},503);
  const result=await session.admin.auth.admin.getUserById(recipientId),recipient=result.data?.user;
  if(result.error||!recipient?.email||!recipient.email_confirmed_at)return privateJSON({error:'This account does not have a verified email address.'},400);
  const fingerprint=createHash('sha256').update(JSON.stringify([recipientId,subject,body])).digest('hex');
  const {error:insertError}=await session.admin.from('admin_email_events').insert({request_id:requestId,admin_id:session.user.id,recipient_id:recipientId,fingerprint});
  if(insertError){const {data:existing,error}=await session.admin.from('admin_email_events').select('admin_id,recipient_id,fingerprint,status,created_at').eq('request_id',requestId).maybeSingle();if(error||!existing||existing.admin_id!==session.user.id||existing.recipient_id!==recipientId||existing.fingerprint!==fingerprint)return privateJSON({error:'This request cannot be reused.'},409);if(existing.status==='sent')return privateJSON({accepted:true});if(Date.now()-Date.parse(existing.created_at)>23*3600000)return privateJSON({error:'The previous send status is unknown. Check Resend before sending again.'},409);}
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json','Idempotency-Key':`admin-${requestId}`},body:JSON.stringify({from,to:[recipient.email],subject:subject.trim(),text:body.trim()}),signal:AbortSignal.timeout(15000)});
  if(!response.ok)return privateJSON({error:'The email provider did not accept the message. Retry with the same draft.'},502);
  const {error}=await session.admin.from('admin_email_events').update({status:'sent'}).eq('request_id',requestId);if(error)return privateJSON({error:'The message may have been sent. Retry the same draft to check safely.'},503);
  return privateJSON({accepted:true});
 }catch{return privateJSON({error:'The send status is unknown. Retry the same draft to avoid duplicates.'},503);}
}
