import {readFile,writeFile,mkdir} from 'node:fs/promises';
import sharp from 'sharp';
import {editionTemplates} from '../src/lib/templates/edition-catalog.js';
import {editionRecipe} from '../src/lib/templates/edition-recipes.js';
import {generateRecipe,validateCuratedQuality} from '../src/lib/templates/curated-generate.js';
import photos from '../src/lib/creative/photo-library.json' with {type:'json'};
import {render} from './template-preview-render.mjs';
const assets={},lookup=new Map(photos.map(p=>[p.id,p]));await mkdir('public/images/templates',{recursive:true});const issues=[];
for(const t of editionTemplates){try{const recipe=editionRecipe(t.id);for(const c of recipe.commands.filter(c=>c[0]==='p')){const key=c[1];if(assets[key])continue;const buffer=await sharp(await readFile('public'+lookup.get(key).path)).resize({width:700,height:900,fit:'inside'}).png().toBuffer(),size=await sharp(buffer).metadata();assets[key]={src:`data:image/png;base64,${buffer.toString('base64')}`,width:size.width,height:size.height};}const doc=generateRecipe(recipe,assets),warnings=validateCuratedQuality(doc);if(warnings.length)issues.push([t.id,warnings]);await sharp(Buffer.from(render(doc))).resize({width:420}).webp({quality:83}).toFile(`public/images/templates/${t.id}.webp`);}catch(e){issues.push([t.id,e.message]);}}
await writeFile('/tmp/comvexa-edition-issues.json',JSON.stringify(issues,null,2));console.log({templates:editionTemplates.length,issues:issues.length,examples:issues.slice(0,8)});if(issues.length)process.exitCode=1;
for(let sheet=0;sheet<4;sheet++){const samples=editionTemplates.filter((_,i)=>i%20===sheet*5).slice(0,25),parts=[];for(let i=0;i<samples.length;i++){const x=i%5*220,y=Math.floor(i/5)*315;parts.push({input:await sharp(`public/images/templates/${samples[i].id}.webp`).resize(210,280,{fit:'contain',background:'#dedede'}).png().toBuffer(),left:x,top:y});parts.push({input:Buffer.from(`<svg width="215" height="30"><text x="4" y="20" font-size="12">${samples[i].id}</text></svg>`),left:x,top:y+280});}await sharp({create:{width:1100,height:1575,channels:3,background:'#fff'}}).composite(parts).png().toFile(`/tmp/comvexa-edition-${sheet}.png`);}
