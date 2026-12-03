import {createHmac,timingSafeEqual} from 'node:crypto';
import {PLANS,validatePlanChoice} from './plans.js';
export function pricingConfig(env=process.env){const mode=env.PADDLE_ENVIRONMENT;const prices={plus:{monthly:env.PADDLE_PLUS_MONTHLY_PRICE_ID,yearly:env.PADDLE_PLUS_YEARLY_PRICE_ID},studio:{monthly:env.PADDLE_STUDIO_MONTHLY_PRICE_ID,yearly:env.PADDLE_STUDIO_YEARLY_PRICE_ID}};if(!['sandbox','production'].includes(mode)||!env.PADDLE_CLIENT_TOKEN?.startsWith(mode==='sandbox'?'test_':'live_')||!Object.values(prices).flatMap(Object.values).every(v=>typeof v==='string'&&/^pri_[a-z0-9]{26}$/.test(v)))return null;return {environment:mode,token:env.PADDLE_CLIENT_TOKEN,prices};}
export function billingConfig(env=process.env){
 const mode=env.PADDLE_ENVIRONMENT;if(env.COMVEXA_BILLING_ENABLED!=='true'||!['sandbox','production'].includes(mode))return null;
 const supabaseServiceKey=env.COMVEXA_SUPABASE_SECRET_KEY||env.SUPABASE_SERVICE_ROLE_KEY;
 const webhookSecret=env.COMVEXA_PADDLE_WEBHOOK_SECRET||env.PADDLE_WEBHOOK_SECRET;
 const prices={plus:{monthly:env.PADDLE_PLUS_MONTHLY_PRICE_ID,yearly:env.PADDLE_PLUS_YEARLY_PRICE_ID},studio:{monthly:env.PADDLE_STUDIO_MONTHLY_PRICE_ID,yearly:env.PADDLE_STUDIO_YEARLY_PRICE_ID}};
 if(!Object.values(prices).flatMap(Object.values).every(v=>typeof v==='string'&&/^pri_[a-z0-9]{26}$/.test(v)))return null;
 if(new Set(Object.values(prices).flatMap(Object.values)).size!==4||!env.PADDLE_API_KEY||!webhookSecret||!supabaseServiceKey||!env.PADDLE_CLIENT_TOKEN?.startsWith(mode==='sandbox'?'test_':'live_'))return null;
 return {mode,prices,token:env.PADDLE_CLIENT_TOKEN,apiKey:env.PADDLE_API_KEY,webhookSecret,secretKey:supabaseServiceKey,base:mode==='sandbox'?'https://sandbox-api.paddle.com':'https://api.paddle.com'};
}
export function verifyPaddleSignature(raw,header,secret,now=Date.now()){
 if(typeof header!=='string'||header.length>1024||!secret)return false;
 const parts=header.split(';').map(p=>p.trim().split('=')),timestamps=parts.filter(([key])=>key==='ts');if(timestamps.length!==1||!/^\d+$/.test(timestamps[0][1]))return false;
 const ts=timestamps[0][1];if(Math.abs(now/1000-Number(ts))>5)return false;
 const expected=createHmac('sha256',secret).update(ts+':').update(raw).digest();
 return parts.some(([key,value])=>key==='h1'&&/^[a-f0-9]{64}$/.test(value||'')&&timingSafeEqual(Buffer.from(value,'hex'),expected));
}
export function paddleChoice(data,config){
 if(!Array.isArray(data?.items)||data.items.length!==1||data.items[0].quantity!==1)throw Error('Unexpected subscription items.');
 const price=data.items[0].price?.id;for(const [plan,cycles] of Object.entries(config.prices))for(const [interval,id] of Object.entries(cycles))if(price===id)return {plan,interval};throw Error('Unknown subscription price.');
}
export function checkoutPayload(choice,user,config){const {plan,interval}=validatePlanChoice(choice);if(plan==='free')throw Error('Free does not require checkout.');return {items:[{price_id:config.prices[plan][interval],quantity:1}],collection_mode:'automatic',custom_data:{comvexa_user_id:user.id,comvexa_plan:plan,comvexa_interval:interval}};}
export async function paddleRequest(config,path,body,method='POST'){
 const response=await fetch(config.base+path,{method,headers:{Authorization:`Bearer ${config.apiKey}`,'Content-Type':'application/json','Paddle-Version':'1'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Paddle could not complete this request. Please try again.');return (await response.json()).data;
}

export function validatePaddlePrice(price,choice){const {plan,interval}=validatePlanChoice(choice),expected=PLANS.find(p=>p.id===plan)[interval==='yearly'?'yearly':'monthly'];if(plan==='free'||price?.status!=='active'||price.unit_price?.currency_code!=='USD'||String(price.unit_price?.amount)!==String(expected)||price.billing_cycle?.interval!==(interval==='yearly'?'year':'month')||price.billing_cycle?.frequency!==1||price.trial_period)throw Error('The configured Paddle price does not match the advertised package. No checkout was opened.');return price;}
