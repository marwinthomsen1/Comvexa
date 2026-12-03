import {authClient,privateJSON} from '@/lib/auth/server';
import {membershipsEnabled} from '@/lib/billing/server';
import {PLANS} from '@/lib/billing/plans';
import {billingConfig,pricingConfig} from '@/lib/billing/paddle';
export async function GET(){let offer=null;if(membershipsEnabled()){try{const client=await authClient();const {data,error}=await client.rpc('launch_offer_status');if(!error)offer=data;}catch{/* Never invent an availability count. */}}const billing=billingConfig();return privateJSON({plans:PLANS,offer,membershipsReady:!!offer,pricing:pricingConfig(),checkout:billing?{ready:true,environment:billing.mode,token:billing.token,prices:billing.prices}:{ready:false}});}
