import {createHash, timingSafeEqual} from 'node:crypto';
import {billingConfig, paddleRequest} from '@/lib/billing/paddle';
import {billingAdmin} from '@/lib/billing/server';
import {privateJSON} from '@/lib/auth/server';

export const runtime='nodejs';
export const maxDuration=60;
const day=86400000;
function authorized(header,secret){
 if(!secret||secret.length<32)return false;
 const expected=Buffer.from(`Bearer ${secret}`),actual=Buffer.from(header||'');
 return expected.length===actual.length&&timingSafeEqual(expected,actual);
}
function safe(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function content(plan,date,url){
 const title=`Your Comvexa ${plan} subscription renews soon`;
 const text=`Your Comvexa ${plan} subscription is scheduled to renew on ${date}. Paddle will charge your saved payment method unless you cancel before renewal. The amount, taxes, and payment details are available in your billing portal. Manage or cancel: ${url}`;
 const html=`<div style="background:#0b1029;padding:32px 16px;font-family:Arial,sans-serif;color:#f7f3ff"><div style="max-width:560px;margin:auto;background:#171934;border:1px solid #51416d;border-radius:20px;padding:32px"><p style="color:#c8a3ff;font-weight:bold;letter-spacing:2px;font-size:12px">COMVEXA · BILLING</p><h1 style="font-size:28px;line-height:1.2">Your next creative chapter is coming.</h1><p style="line-height:1.7">Your <strong>Comvexa ${safe(plan)}</strong> subscription is scheduled to renew on <strong>${safe(date)}</strong>.</p><p style="line-height:1.7">Paddle will charge your saved payment method unless you cancel before renewal. Review the amount, taxes and payment details in your billing portal.</p><p style="margin:28px 0"><a href="${safe(url)}" style="display:inline-block;background:#8d4ade;color:white;text-decoration:none;padding:14px 20px;border-radius:10px;font-weight:bold">Manage your subscription</a></p><p style="color:#c4bdd8;font-size:13px;line-height:1.6">Your billing portal lets you update your payment method or cancel your subscription.</p></div></div>`;
 return {subject:title,text,html};
}
export async function GET(request){
 if(!authorized(request.headers.get('authorization'),process.env.CRON_SECRET))return privateJSON({error:'Unauthorized.'},401);
 const config=billingConfig(),key=process.env.RESEND_API_KEY,from=process.env.COMVEXA_BILLING_EMAIL_FROM||process.env.COMVEXA_EMAIL_FROM;
 let origin;try{const u=new URL(process.env.COMVEXA_PUBLIC_URL);if(u.protocol!=='https:'||u.pathname!=='/'||u.search||u.hash||u.username||u.password)throw Error();origin=u.origin;}catch{return privateJSON({error:'Billing reminder origin is not configured.'},503);}
 if(!config||!key||!from)return privateJSON({error:'Billing reminders are not configured.'},503);
 const admin=billingAdmin(config.secretKey),now=Date.now(),limit=new Date(now+8*day).toISOString();let sent=0,failed=0,offset=0;
 try{
  for(;;){
   const {data:rows,error}=await admin.from('account_memberships').select('user_id,subscription_id,paid_until,billing_interval,paid_plan').eq('subscription_status','active').gte('paid_until',new Date(now).toISOString()).lte('paid_until',limit).order('user_id').range(offset,offset+99);
   if(error)throw error;
   for(const row of rows){
    let claimed=false,renewal;
    try{
     if(!/^sub_[a-z0-9]{26}$/.test(row.subscription_id||'')||!['plus','studio'].includes(row.paid_plan))continue;
     const sub=await paddleRequest(config,`/subscriptions/${row.subscription_id}`,null,'GET');
     renewal=sub.next_billed_at;const due=Date.parse(renewal),notice=row.billing_interval==='yearly'?7:3;
     if(sub.status!=='active'||sub.scheduled_change||!Number.isFinite(due)||due<=Date.now()||due>Date.now()+notice*day||Math.abs(due-Date.parse(row.paid_until))>60000)continue;
     const {data:user,error:userError}=await admin.auth.admin.getUserById(row.user_id);if(userError||!user?.user?.email||!user.user.email_confirmed_at)throw Error('Account email unavailable');
     const {data:ok,error:claimError}=await admin.rpc('claim_billing_reminder',{subscription:row.subscription_id,renewal});if(claimError)throw claimError;if(!ok)continue;claimed=true;
     const date=new Intl.DateTimeFormat('en',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(due))+' (UTC)';
     const message=content(`${row.paid_plan==='studio'?'Studio':'Plus'} (${row.billing_interval})`,date,`${origin}/dashboard/billing`);
     const id=createHash('sha256').update(`${row.subscription_id}:${renewal}`).digest('hex');
     const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json','Idempotency-Key':`renewal-${id}`},body:JSON.stringify({from,to:[user.user.email],...message}),signal:AbortSignal.timeout(15000)});
     if(!response.ok)throw Error('Email provider unavailable');
     const {error:finishError}=await admin.rpc('finish_billing_reminder',{subscription:row.subscription_id,renewal,delivered:true});if(finishError)throw finishError;claimed=false;sent++;
    }catch{failed++;if(claimed){/* Keep the lease: an ambiguous provider response must not immediately retry. */}}
   }
   if(rows.length<100)break;offset+=rows.length;
  }
  return privateJSON({processed:true,sent,failed},failed?503:200);
 }catch{return privateJSON({error:'Billing reminder processing failed.'},503);}
}
