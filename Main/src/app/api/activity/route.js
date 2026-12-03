import {cloudConfig,trustedWrite,readBoundedJSON} from '@/lib/auth/config';
import {authClient,verifiedUser,privateJSON} from '@/lib/auth/server';
import {billingAdmin} from '@/lib/billing/server';
import {allowAuthAttempt} from '@/lib/auth/rate-limit';
export async function POST(request){
 const config=cloudConfig();if(!trustedWrite(request,config))return privateJSON({error:'Untrusted request.'},403);
 const secret=process.env.COMVEXA_SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;if(!secret)return privateJSON({error:'Metrics unavailable.'},503);
 try{
  const {kind}=await readBoundedJSON(request,128),admin=billingAdmin(secret);
  if(kind==='view'){
   const address=(request.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim();
   if(!allowAuthAttempt(`view:${address}`))return privateJSON({ok:true});
   const {error}=await admin.rpc('record_public_page_view');if(error)throw error;
  }else if(kind==='active'){
   const user=await verifiedUser(await authClient());if(!user)return privateJSON({error:'Sign in required.'},401);
   const {error}=await admin.from('admin_activity').upsert({user_id:user.id,last_seen:new Date().toISOString()});if(error)throw error;
  }else return privateJSON({error:'Invalid activity.'},400);
  return privateJSON({ok:true});
 }catch{return privateJSON({error:'Metrics unavailable.'},503);}
}
