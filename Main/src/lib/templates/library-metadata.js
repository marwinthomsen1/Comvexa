import {editionTemplates} from './edition-catalog.js';
import {volumeTemplates} from './volume-two.js';
import curated from './curated-metadata.json' with {type:'json'};
import {videoTemplates} from '../video/catalog.js';
import {expansionTemplates} from './expansion-catalog.js';
const labels=[['video','Video & Motion'],['resumes','CVs & Resumes'],['presentations','Presentations'],['social','Social Media'],['posters','Posters & Flyers'],['business','Business & Marketing'],['events','Invitations & Events'],['business-cards','Business Cards'],['certificates','Certificates'],['food','Food & Restaurants'],['brochures','Brochures'],['catalogs','Product Catalogs'],['portfolios','Portfolios'],['planners','Planners & Calendars'],['personal','Education'],['collages','Photo Collages'],['travel','Travel & Tourism'],['fashion','Fashion & Beauty'],['motors','Cars & Motorcycles'],['property','Real Estate'],['other','Other Creative Designs']];
// Keep original IDs and recipes; only discovery classification changes.
const templates=[...editionTemplates,...volumeTemplates,...videoTemplates,...expansionTemplates,...curated.templates.map(t=>({...t,category:['poster','flyer'].includes(t.ratio)?'posters':t.category,pageCount:1}))];
const sizes={...curated.sizes,'video-vertical':{width:1080,height:1920,label:'Vertical video'},'video-landscape':{width:1920,height:1080,label:'Landscape video'},'resume-a4':{width:2480,height:3508,label:'A4 portrait · 300 ppi'},letter:{width:2550,height:3300,label:'US Letter'},card:{width:1050,height:600,label:'Business card · 3.5 × 2 in'},'print-landscape':{width:3508,height:2480,label:'A4 landscape · 300 ppi'},slides:{width:1600,height:900,label:'Presentation · 16:9'}};
export default {templates,sizes,categories:labels.map(([id,name])=>[id,name,templates.filter(t=>t.category===id).length])};
const expansionIds=new Set(expansionTemplates.map(t=>t.id));
export const templateThumbnail=t=>`/images/templates/${t.id}.${(t.id.startsWith('collection-')||t.id.startsWith('edition-'))?'webp':t.video||expansionIds.has(t.id)&&!t.id.startsWith('collage-')?'svg':'webp'}`;
