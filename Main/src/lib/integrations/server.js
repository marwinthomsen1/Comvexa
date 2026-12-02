import 'server-only';
import {cloudConfig,trustedWrite} from '@/lib/auth/config';
import {authClient,privateJSON,verifiedUser} from '@/lib/auth/server';
export async function integrationSession(request,write=false){const config=cloudConfig();if(!config)return {response:privateJSON({error:'Online services are not configured.'},503)};if(write&&!trustedWrite(request,config))return {response:privateJSON({error:'Untrusted request.'},403)};const client=await authClient(),user=await verifiedUser(client);if(!user)return {response:privateJSON({error:'Sign in to use this tool.'},401)};return {client,user};}
export async function reserveUsage(client,feature){const {data,error}=await client.rpc('reserve_beta_usage',{feature_name:feature});if(error)throw Error('This online tool needs its database setup. Your draft is safe.');if(!data)throw Error('You have reached today’s beta limit for this tool. Try again tomorrow.');}
