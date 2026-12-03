import {membershipSession,readMembership,billingAdmin} from '@/lib/billing/server';
import {billingConfig,checkoutPayload,paddleRequest,validatePaddlePrice} from '@/lib/billing/paddle';
import {validatePlanChoice} from '@/lib/billing/plans';
import {privateJSON} from '@/lib/auth/server';
import {cloudConfig,trustedWrite,readBoundedJSON} from '@/lib/auth/config';
import {allowAuthAttempt} from '@/lib/auth/rate-limit';
export async function POST(request){if(!trustedWrite(request,cloudConfig()))return privateJSON({error:'Untrusted request.'},403);try{
 const session=await membershipSession();if(!session)return privateJSON({error:'Sign in before subscribing.'},401);
 const config=billingConfig();if(!config)return privateJSON({error:'Paddle checkout is not connected yet. No payment has been taken.'},503);
 let choice;try{choice=validatePlanChoice(await readBoundedJSON(request,1024));if(choice.plan==='free')throw Error('Free does not require checkout.');}catch(e){return privateJSON({error:e.message},400);}
 const membership=await readMembership(session.client);
 if(membership.founder_ends_at&&Date.parse(membership.founder_ends_at)>Date.now())return privateJSON({error:'Your launch gift already unlocks everything. You do not need to pay during your launch gift.'},409);
 if(membership.subscription_id&&['active','trialing','past_due','paused'].includes(membership.subscription_status))return privateJSON({error:'Manage your existing subscription before starting another one.'},409);
 if(!allowAuthAttempt('checkout:'+session.user.id))return privateJSON({error:'Too many checkout attempts. Try again later.'},429);
 const price=await paddleRequest(config,`/prices/${config.prices[choice.plan][choice.interval]}`,null,'GET');validatePaddlePrice(price,choice);
 const transaction=await paddleRequest(config,'/transactions',checkoutPayload(choice,session.user,config));if(!/^txn_[a-z0-9]+$/.test(transaction?.id||''))throw Error('Paddle returned an invalid checkout.');
 const admin=billingAdmin(config.secretKey);const {error}=await admin.from('billing_checkouts').insert({transaction_id:transaction.id,user_id:session.user.id,plan:choice.plan,billing_interval:choice.interval});if(error)throw Error('Checkout could not be linked to your account. Please try again.');
 return privateJSON({transactionId:transaction.id});
 }catch(e){return privateJSON({error:e.message},503);}}
