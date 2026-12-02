import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {cloudConfig} from '@/lib/auth/config';
import {authClient,verifiedUser} from '@/lib/auth/server';
import {effectivePlan,featureAllowed} from './plans';
export function membershipsEnabled(){return process.env.COMVEXA_MEMBERSHIPS_ENABLED==='true';}
export async function readMembership(client){if(!membershipsEnabled())throw Error('Packages are being set up. Your work is safe.');const {data,error}=await client.rpc('my_membership');if(error||!data)throw Error('Package service is unavailable. Please try again.');return data;}
export async function requireFeature(client,feature){const membership=await readMembership(client);if(!featureAllowed(membership,feature)){const error=Error('This tool needs an upgraded package. View packages in Account → My package.');error.status=403;throw error;}return membership;}
export function billingAdmin(secret){const config=cloudConfig();if(!config)throw Error('Account service is unavailable.');return createClient(config.url,secret,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(url,opts)=>fetch(url,{...opts,signal:AbortSignal.timeout(10000)})}});}
export async function membershipSession(){const client=await authClient();if(!client)return null;const user=await verifiedUser(client);return user?{client,user}:null;}
export const membershipResult=membership=>({membership,effectivePlan:effectivePlan(membership)});
