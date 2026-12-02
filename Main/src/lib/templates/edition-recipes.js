import {editionBriefs,editionTemplates} from './edition-catalog.js';
import photos from '../creative/photo-library.json' with {type:'json'};
import {CURATED_SIZES} from './curated-catalog.js';
const palettes=[['#f4ede2','#263d36','#d4784f','#e1dccb'],['#e9f0ed','#183e49','#a9c9c7','#d0e0da'],['#f3f1e6','#203829','#c4d961','#e1e6cb'],['#f6eee8','#402a36','#cb7663','#ead5d9'],['#eceede','#2d442e','#a5b587','#d8dec7'],['#f2e7d6','#3e2b22','#c58c55','#e5d1b8'],['#e9e8e2','#282f33','#b49b7e','#d0d2cc'],['#f2f0e6','#1b3045','#a7c3df','#d8e1e8'],['#f3eadb','#483425','#b49c69','#e3d5ba'],['#f4e7e2','#573d42','#d6a1a0','#e9ccca'],['#eee9df','#39483d','#a5b49b','#dbdece'],['#f5e9d5','#513d29','#dcab66','#ebd5ae'],['#e6ece8','#274a44','#b2c4a1','#d3dfd5'],['#f3efe6','#343c49','#afbdc9','#dce1e4'],['#edf0f6','#253b61','#a9bbeb','#d3dcef'],['#ebe6df','#35332e','#bba083','#d8d0c2'],['#211e35','#fff0df','#d8a6cf','#453752'],['#f2eddf','#34483b','#a9bc8c','#dce4c8'],['#e4ebe1','#284332','#b6c48d','#cfddc4'],['#e9e6f2','#302e4e','#b6a3d9','#d7cfe8']];
const byId=new Map(editionTemplates.map(t=>[t.id,t]));
export function editionRecipe(id){const t=byId.get(id);if(!t)throw Error('Template not found.');const b=editionBriefs.find(b=>b.slug===t.brief),H=1000*CURATED_SIZES[t.ratio].height/CURATED_SIZES[t.ratio].width,m=48+b.index%5*3,g=18+b.index%4*3,C=1000-2*m,commands=[];
 const T=(v,x,y,w,h,size=56,font='sans',color='i',align='left',weight='bold')=>commands.push(['t',v,x,y*H,w,Math.max(h*H,size*1.25),size,font,color,align,weight]);
 const R=(x,y,w,h,c='a',radius=0)=>commands.push(['r',x,y*H,w,h*H,c,radius]);
 const E=(x,y,w,h,c='a')=>commands.push(['e',x,y*H,w,h*H,c]);
 // Narrow subject-specific imagery instead of assigning unrelated category photos.
 const subjects={
  ceramics:/Quiet living|Warm home|Modern lounge|Bright apartment/i,
  coast:/coast|shore|beach|cove|ocean|sea stacks/i,
  cycling:/bicycl|cyclist/i,
  gallery:/Glass geometry|Brutalist|historic facade|paper lantern/i,
  botanical:/leaf|leaves|blossom|tulip|bouquet|petals|botanical|buds/i,
  roastery:/coffee|espresso|cafe table|Cafe courtyard/i,
  running:/Trainers|city stairway|forest trail/i,
  bookshop:/book|Library|Study notes/i,
  skincare:/green leaf|Botanical detail|Fresh green buds|Mindful movement/i,
  bakery:/breakfast|Pancake|Cookies|croissant/i,
  retreat:/Yoga|Mindful|Quiet moment|Quiet lake|Sunrise over forest/i,
  housing:/living room|apartment|lounge|Warm home/i,
  music:/Piano keys|Guitar pedal|Party lights/i,
  market:/vegetables|green chillies|raspberries|Harvesting|salad|Seasonal bowl/i,
  wildlife:/Leopard|Wolf|Deer|Wildlife|Pelican|Shorebirds/i,
 };
 const pool=photos.filter(p=>subjects[b.slug]?subjects[b.slug].test(p.name):p.category===b.photoCategory),photoPool=pool.length?pool:photos;
 const P=(x,y,w,h,n=0)=>commands.push(['p',photoPool[(b.index*3+t.layout+n)%photoPool.length].id,x,y*H,w,h*H]);
 const title=(x,y,w,h,size=80,align='left')=>T(b.title,x,y,w,h,size,t.layout%3===0?'serif':'sans','i',align);
 const body=(x,y,w,h,size=25,align='left')=>T(b.body,x,y,w,h,size,'sans','i',align,'normal');
 const label=(x=m,y=.045,w=C)=>T(b.name.toUpperCase(),x,y,w,.035,18,'mono');
 const foot=()=>{R(m,.922,C,.0015,'i');T(b.cta,m,.94,C,.035,18);};
 const note=(n,x,y,w,h=.055)=>T(b.details[n],x,y,w,h,23,'sans','i','left','normal');
 switch(t.layout){
 case 0:label();P(m,.13,(C-g)/2,.44);P(m+(C+g)/2,.19,(C-g)/2,.44,1);title(m,.67,C,.12);body(m,.81,C,.07);foot();break;
 case 1:R(0,0,1000,.35,'s');label();T('01',m,.11,180,.13,120,'serif');title(270,.115,1000-m-270,.18,84);P(m,.39,C,.37);body(m,.80,C,.075);foot();break;
 case 2:label();title(m,.12,C,.17,78);for(let i=0;i<3;i++){P(m+i*(C+g)/3,.34,(C-2*g)/3,.32,i);T(`0${i+1}`,m+i*(C+g)/3,.68,(C-2*g)/3,.04,18,'mono');}body(m,.77,C,.1);foot();break;
 case 3:R(0,0,240,1,'s');T('FIELD\nNOTES',m,.045,150,.1,24,'mono');T(`${String(b.index+1).padStart(2,'0')} / 2026`,m,.86,160,.06,18,'mono');label(280,.045,660);P(280,.14,1000-m-280,.34);title(280,.53,1000-m-280,.17,76);body(280,.75,1000-m-280,.12);T(b.cta,280,.94,650,.035,18);break;
 case 4:P(0,0,430,1);R(430,0,570,1,'s');label(470,.07,480);title(470,.24,470,.36,68);T(b.cta,470,.78,470,.08,22);break;
 case 5:R(0,0,1000,.12,'a');label(m,.04);title(m,.18,C,.21,92);R(m,.44,C,.3,'s');body(m+30,.49,C-60,.17,34);note(0,m,.80,C);foot();break;
 case 6:P(0,0,1000,.66);R(m,.55,C,.32,'b');label(m+28,.58,C-56);title(m+28,.65,C-56,.12,70);body(m+28,.80,C-56,.055,23);T(b.cta,m,.94,C,.035,18);break;
 case 7:label();title(m,.13,C,.17,85);P(m,.36,C*.58,.43);P(m+C*.58+g,.36,C*.42-g,.22,1);note(0,m+C*.58+g,.62,C*.42-g,.13);body(m,.83,C,.06);foot();break;
 case 8:label();T('THE WEEKEND EDIT',m,.12,C,.04,19,'mono');title(m,.20,C,.15,90);P(m,.40,C,.32);for(let i=0;i<3;i++)note(i,m,.76+i*.045,C,.035);foot();break;
 case 9:label();E(490,.16,440,.44,'s');P(m,.16,540,.44);title(m,.65,C,.14,88);body(m,.81,C,.065);foot();break;
 case 10:label();title(m,.13,C,.15,82);for(let i=0;i<3;i++){R(m,.35+i*.16,C,.001,'i');T(`0${i+1}`,m,.38+i*.16,90,.06,40,'serif');note(i,m+130,.39+i*.16,C-130,.06);}foot();break;
 case 11:R(0,0,1000,.3,'s');label();title(m,.12,C,.13,84);for(let i=0;i<3;i++){T(`0${i+1}`,m,.36+i*.16,200,.11,88,'serif','a');note(i,280,.38+i*.16,650,.06);}body(m,.84,C,.055,23);foot();break;
 case 12:label();title(m,.15,C,.15,82);R(m,.35,3,.47,'i');for(let i=0;i<3;i++){T(`0${i+1}`,m+28,.37+i*.15,70,.04,20,'mono');note(i,m+120,.37+i*.15,C-150,.07);}foot();break;
 case 13:R(m,.12,C*.57,.60,'s');P(m+22,.15,C*.57-44,.42);P(510,.32,1000-m-510,.40,1);label();title(m,.76,C,.12,74);foot();break;
 case 14:label(m,.07);R(m,.21,12,.53,'a');title(m+45,.22,C-45,.31,80);T(b.cta,m+45,.69,C-45,.09,24);break;
 case 15:label();title(m,.13,C,.19,92);P(m,.38,C,.33);body(m,.76,C*.60,.12,25);for(let i=0;i<3;i++)note(i,650,.76+i*.045,1000-m-650,.04);foot();break;
 case 16:P(0,0,1000,.48);R(0,.48,1000,.52,'s');label(m,.53);title(m,.62,C,.14,90);body(m,.79,C,.07,27);T(b.cta,m,.94,C,.035,18);break;
 case 17:label();title(m,.14,C,.15,88);P(m,.35,C*.67,.46);P(m+C*.67+g,.35,C*.33-g,.21,1);P(m+C*.67+g,.60,C*.33-g,.21,2);body(m,.84,C,.055,23);foot();break;
 case 18:R(m,.045,C,.85,'s');R(m+12,.055,C-24,.83,'b');E(450,.12,100,.072,'a');T('YOU ARE INVITED',m+35,.24,C-70,.04,20,'mono','i','center');title(m+35,.35,C-70,.20,88,'center');body(m+50,.62,C-100,.10,27,'center');T(b.cta,m+35,.79,C-70,.05,22,'sans','i','center');break;
 case 19:P(0,0,1000,1);R(m,.14,C*.62,.72,'b');label(m+24,.19,C*.62-48);title(m+24,.33,C*.62-48,.26,66);T(b.cta,m+24,.70,C*.62-48,.08,21);break;
 case 20:label();T('OUR POINT OF VIEW',m,.14,C,.04,20,'mono');title(m,.25,C,.26,120);R(m,.57,120,.008,'a');body(m,.65,C,.14,38);foot();break;
 case 21:R(0,0,1000,.7,'s');label();P(m+90,.14,C-180,.40);title(m,.59,C,.16,86);body(m,.80,C,.07,25);foot();break;
 case 22:P(0,0,1000,.5);R(0,.5,1000,.5,'b');label(m,.54);title(m,.62,C,.16,100);note(0,m,.82,C,.045);T(b.cta,m,.94,C,.035,18);break;
 case 23:label();R(m,.13,C,.002,'i');title(m,.18,C,.17,100);P(m,.41,C*.40,.40);body(m+C*.40+g,.41,C*.60-g,.16,30);for(let i=0;i<3;i++)note(i,m+C*.40+g,.62+i*.065,C*.60-g,.055);foot();break;
 case 24:label();title(m,.13,C,.13,86);for(let i=0;i<3;i++){P(m,.31+i*.19,C*.43,.15,i);T(`0${i+1}`,m+C*.43+g,.32+i*.19,75,.035,20,'mono');note(i,m+C*.43+g,.37+i*.19,C*.57-g,.07);}foot();break;
 }
 return {...t,palette:palettes[b.index],commands};
}
