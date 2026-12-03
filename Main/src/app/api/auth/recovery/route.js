import {cloudConfig,trustedWrite,readBoundedJSON} from '@/lib/auth/config';
import {authClient,privateJSON} from '@/lib/auth/server';
import {allowAuthAttempt} from '@/lib/auth/rate-limit';
export async function POST(request){
 const config=cloudConfig();if(!trustedWrite(request,config))return privateJSON({error:'Account service is unavailable.'},403);
 try{
  const input=await readBoundedJSON(request,4096);
  if(input?.action==='request'){
   const email=typeof input.email==='string'?input.email.trim().toLowerCase():'';
   if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return privateJSON({error:'Enter a valid email address.'},400);
   const address=(request.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim();
   if(!allowAuthAttempt(`recover-ip:${address}`)||!allowAuthAttempt(`recover-email:${email}`))return privateJSON({error:'Too many attempts. Please try again later.'},429);
   const {error}=await (await authClient()).auth.resetPasswordForEmail(email,{redirectTo:`${config.origin}/reset-password`});
   if(error&&error.status===429)return privateJSON({error:'Too many attempts. Please try again later.'},429);
   if(error)return privateJSON({error:'Recovery is unavailable. Please try again later.'},503);
   return privateJSON({ok:true});
  }
  if(input?.action==='reset'){
   if(typeof input.token!=='string'||!/^[a-zA-Z0-9_-]{20,256}$/.test(input.token)||typeof input.password!=='string'||input.password.length<12||input.password.length>128)return privateJSON({error:'Check your recovery link and use 12–128 characters for your password.'},400);
   const client=await authClient(),verified=await client.auth.verifyOtp({token_hash:input.token,type:'recovery'});
   if(verified.error||!verified.data.user)return privateJSON({error:'This recovery link is invalid or expired. Request a new one.'},400);
   try{const {error}=await client.auth.updateUser({password:input.password});if(error)return privateJSON({error:'Password could not be changed. Request a new recovery link and try again.'},400);return privateJSON({ok:true});}finally{await client.auth.signOut({scope:'local'});}
  }
  return privateJSON({error:'Invalid recovery request.'},400);
 }catch{return privateJSON({error:'Recovery is unavailable. Please try again later.'},503);}
}
