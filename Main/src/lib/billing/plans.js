export const PLANS=[
 {id:'free',name:'Free',monthly:0,yearly:0,description:'A little spark. Plenty of possibility.',features:['Core editor, templates and photos','400 CC0 music tracks','Documents, spreadsheets, charts and QR codes','PNG, JPG, PDF and 720p video exports','Personal whiteboards and content planner']},
 {id:'plus',name:'Plus',monthly:299,yearly:2499,description:'More ways to make it yours.',features:['Everything in Free','Brand kits and bulk creation','Background tools and smart resize','PDF/SVG import and PowerPoint export','1080p video exports']},
 {id:'studio',name:'Studio',monthly:499,yearly:3999,description:'Your whole creative toolkit.',features:['Everything in Plus','AI writing tools','Shared whiteboards and invitations','Website publishing','Email test delivery']},
];
export const PLAN_IDS=PLANS.map(p=>p.id);
export const PAID_FEATURES={brands:'plus',bulk:'plus',background:'plus',resize:'plus',fileImport:'plus',powerpoint:'plus',videoHD:'plus',ai:'studio',sharing:'studio',publishing:'studio',email:'studio'};
export function validatePlanChoice(value){if(!value||!PLAN_IDS.includes(value.plan)||!['monthly','yearly'].includes(value.interval))throw Error('Choose a package and monthly or yearly billing.');return {plan:value.plan,interval:value.interval};}
export function effectivePlan(membership,now=Date.now()){
 if(membership?.founder_ends_at&&Date.parse(membership.founder_ends_at)>now)return 'studio';
 if(['active','trialing'].includes(membership?.subscription_status)&&Date.parse(membership?.paid_until)>now&&['plus','studio'].includes(membership?.paid_plan))return membership.paid_plan;
 return 'free';
}
export function featureAllowed(membership,feature,now=Date.now()){const required=PAID_FEATURES[feature];if(!required)return true;return PLAN_IDS.indexOf(effectivePlan(membership,now))>=PLAN_IDS.indexOf(required);}
export function priceLabel(plan,interval){const entry=PLANS.find(p=>p.id===plan);if(!entry)throw Error('Unknown package.');return `$${(entry[interval==='yearly'?'yearly':'monthly']/100).toFixed(2)}`;}
