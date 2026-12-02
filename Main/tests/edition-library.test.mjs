import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {editionTemplates,editionBriefs,editionLayouts} from '../src/lib/templates/edition-catalog.js';
import {editionRecipe} from '../src/lib/templates/edition-recipes.js';
import {generateRecipe,validateCuratedQuality} from '../src/lib/templates/curated-generate.js';
import metadata,{templateThumbnail} from '../src/lib/templates/library-metadata.js';
import {discoverTemplates} from '../src/lib/templates/discovery.js';
import photos from '../src/lib/creative/photo-library.json' with {type:'json'};
const assets=Object.fromEntries(photos.map(p=>[p.id,{src:'data:image/webp;base64,AAAA',width:2000,height:1400}]));
test('500 edition templates open as editable documents with distinct recipes and valid previews',async()=>{
 assert.equal(editionTemplates.length,500);assert.equal(editionBriefs.length,20);assert.equal(editionLayouts.length,25);assert.equal(metadata.templates.length,1163);assert.equal(new Set(metadata.templates.map(t=>t.id)).size,1163);
 const recipes=new Set();for(const t of editionTemplates){const recipe=editionRecipe(t.id),doc=generateRecipe(recipe,assets);recipes.add(JSON.stringify(recipe.commands));assert.deepEqual(validateCuratedQuality(doc),[],t.id);assert.ok(doc.elements.some(e=>e.type==='text'));assert.ok(doc.elements.some(e=>e.type==='rect'||e.type==='ellipse'||e.type==='image'));assert.ok(doc.elements.length<=100);const preview=await sharp(await readFile(new URL('../public'+templateThumbnail(t),import.meta.url))).metadata();assert.equal(preview.width,420,t.id);assert.equal(preview.format,'webp');}assert.equal(recipes.size,500);
 assert.equal(discoverTemplates({query:'ceramics'}).filter(t=>t.id.startsWith('edition-')).length,25);
});
test('250 reviewed photo originals are local, distinct, attributed and optimized',async()=>{
 const added=photos.filter(p=>p.collection==='edition-2026');assert.equal(added.length,250);assert.equal(photos.length,310);const hashes=new Set(),sources=new Set();let bytes=0;
 for(const p of added){const full=await readFile(new URL('../public'+p.path,import.meta.url)),info=await sharp(full).metadata(),thumb=await sharp(await readFile(new URL('../public'+p.thumbnail,import.meta.url))).metadata();hashes.add(createHash('sha256').update(full).digest('hex'));sources.add(p.source);bytes+=full.length;assert.equal(Math.max(info.width,info.height),2000,p.name);assert.equal(thumb.width,400);assert.equal(thumb.height,400);assert.ok(p.name&&p.category&&p.keywords&&p.author);assert.match(p.source,/^https:\/\/unsplash.com\//);assert.equal(p.license,'https://unsplash.com/license');await access(new URL('../public'+p.path,import.meta.url));}assert.equal(hashes.size,250);assert.equal(sources.size,250);assert.ok(bytes<120*1024*1024,'Photo bundle must remain optimized');
});
