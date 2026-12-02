import {billingConfig,verifyPaddleSignature,paddleChoice} from '@/lib/billing/paddle';
import {billingAdmin} from '@/lib/billing/server';
import {privateJSON} from '@/lib/auth/server';
export const runtime='nodejs';
export async function POST(request){
 const config=billingConfig();if(!config)return privateJSON({error:'Billing webhook is not configured.'},503);
 const reader=request.body?.getReader();if(!reader)return privateJSON({error:'Missing webhook body.'},400);let size=0;const chunks=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>262144){await reader.cancel();return privateJSON({error:'Webhook too large.'},413);}chunks.push(value);}}finally{reader.releaseLock();}
 const raw=Buffer.concat(chunks.map(value=>Buffer.from(value)));
 if(!verifyPaddleSignature(raw,request.headers.get('paddle-signature'),config.webhookSecret))return privateJSON({error:'Invalid webhook signature.'},401);
 try{
  const event=JSON.parse(raw.toString('utf8'));if(!/^evt_[a-z0-9]{26}$/.test(event.event_id||'')||!Number.isFinite(Date.parse(event.occurred_at)))return privateJSON({error:'Invalid event.'},400);
  if(!['subscription.created','subscription.updated','subscription.activated','subscription.trialing','subscription.past_due','subscription.paused','subscription.resumed','subscription.canceled'].includes(event.event_type))return privateJSON({received:true,ignored:true});
  const data=event.data;if(!/^sub_[a-z0-9]{26}$/.test(data?.id||''))throw Error('Invalid subscription.');
  const {plan,interval}=paddleChoice(data,config),admin=billingAdmin(config.secretKey);
  const {data:known,error:lookupError}=await admin.from('billing_subscription_links').select('user_id,subscription_id').eq('subscription_id',data.id).maybeSingle();if(lookupError)throw Error('Membership database is unavailable.');
  let owner=known?.user_id,transaction=data.transaction_id||null;
  if(!owner){if(!/^txn_[a-z0-9]{26}$/.test(transaction||''))throw Error('Waiting for the subscription creation event.');const {data:checkout,error}=await admin.from('billing_checkouts').select('user_id,plan,billing_interval').eq('transaction_id',transaction).maybeSingle();if(error||!checkout)throw Error('Checkout is not linked yet.');if(checkout.plan!==plan||checkout.billing_interval!==interval)throw Error('Checkout price does not match.');owner=checkout.user_id;}
  const until=data.current_billing_period?.ends_at||null;if(['active','trialing'].includes(data.status)&&!Number.isFinite(Date.parse(until)))throw Error('Missing subscription period.');
  const {data:applied,error}=await admin.rpc('apply_subscription_event',{event_key:event.event_id,event_time:event.occurred_at,owner,subscription:data.id,customer:data.customer_id,plan_name:plan,interval_name:interval,state:data.status,valid_until:until,transaction_key:transaction});if(error)throw Error('Subscription event could not be applied.');
  return privateJSON({received:true,applied});
 }catch{return privateJSON({error:'Webhook could not be applied. Retry is safe.'},503);}
}
