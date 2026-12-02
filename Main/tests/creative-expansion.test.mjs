import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import jsQR from 'jsqr';
import {newDesign,validateDocument,history,commit,undo,makeElement} from '../src/lib/editor/document.js';
import {DEFAULT_TABLE,validateTable} from '../src/lib/editor/table-data.js';
import {insertTable,selectedTable} from '../src/lib/editor/tables.js';
import {qrURL} from '../src/lib/editor/qr-data.js';
import {qrPixels,insertQR} from '../src/lib/editor/qr.js';
import {replaceCaptions,documentCues,parseSRT,formatSRT,validateCues} from '../src/lib/video/captions.js';
import {blankVideo} from '../src/lib/video/document.js';
import {clipboardPayload,pasteSelection} from '../src/lib/editor/clipboard.js';
import {addPage,switchPage} from '../src/lib/editor/pages.js';
import {moveSelection} from '../src/lib/editor/selection.js';
import {designStore} from '../src/lib/editor/store.js';
import {portableEnvelope,parsePortable} from '../src/lib/connected/model.js';
import {searchCommands} from '../src/lib/workspace-ui/commands.js';
const ids=()=>{let n=0;return ()=>`expansion-${++n}`;};
const pixel={src:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLZcQAAAABJRU5ErkJggg==',width:1,height:1};

test('native table cells, datasets, headers and groups survive storage, clipboard, pages and undo',async()=>{
 const id=ids(),source=newDesign(),table=insertTable(source,DEFAULT_TABLE,id);
 assert.equal(table.document.elements.length,1+DEFAULT_TABLE.cells.length*DEFAULT_TABLE.cells[0].length*2);
 assert.deepEqual(selectedTable(table.document,table.ids).tableData,DEFAULT_TABLE);
 assert.deepEqual(undo(commit(history(source),table.document)).present,source);
 await designStore.save('table-expansion',table.document,0);
 assert.deepEqual((await designStore.load('table-expansion')).document,table.document);
 const copy=pasteSelection(table.document,clipboardPayload(table.document,table.ids),id);
 assert.notEqual(selectedTable(copy.document,copy.ids).groupId,selectedTable(copy.document,table.ids).groupId);
 const paged=addPage(table.document,'table-page',{duplicate:true},id);
 assert.deepEqual(selectedTable(paged,paged.elements.map(e=>e.id)).tableData,DEFAULT_TABLE);
 assert.deepEqual(switchPage(paged,'page-1').elements,table.document.elements);
 assert.deepEqual(parsePortable(portableEnvelope(paged,[])).document,paged);
});
test('table replacement retains its position and stacking; invalid or oversized content fails atomically',()=>{
 const id=ids(),source={...newDesign(),elements:[makeElement('rect','under')]},first=insertTable(source,DEFAULT_TABLE,id);
 const moved=moveSelection(first.document,first.ids,30,20),anchor=selectedTable(moved,first.ids);
 const changed={...DEFAULT_TABLE,cells:[['Day','Hours'],['Monday','9–5']]},updated=insertTable(moved,changed,id,anchor.id);
 assert.equal(updated.document.elements[0].id,'under');assert.equal(selectedTable(updated.document,updated.ids).x,anchor.x);
 assert.equal(updated.document.elements.filter(e=>e.type==='text').length,4);
 for(const bad of [{cells:[['One'],['Two','Extra']]},{cells:[['One']]},{color:'red'},{cells:[['x'.repeat(201)],['b']]}])assert.throws(()=>validateTable({...DEFAULT_TABLE,...bad}));
 const snapshot=JSON.stringify(moved);
 assert.throws(()=>insertTable(moved,{...DEFAULT_TABLE,cells:[['a'],['W'.repeat(200)]]},id,anchor.id),/does not fit/);
 assert.equal(JSON.stringify(moved),snapshot);
 assert.throws(()=>insertTable({...moved,elements:moved.elements.map(e=>e.id===anchor.id?{...e,locked:true}:e)},changed,id,anchor.id),/Unlock/);
 const busy={...newDesign(),elements:Array.from({length:95},(_,i)=>makeElement('rect',`busy-${i}`))};assert.throws(()=>insertTable(busy,DEFAULT_TABLE,id),/100-layer/);
});

test('QR pixel output is independently decoded to the exact normalized URL, including Unicode and query strings',()=>{
 for(const raw of ['https://example.com/menu?item=rice&price=250','https://例え.jp/こんにちは?name=José','http://localhost:3000/booking','https://example.com/'+ 'long-path/'.repeat(60)]){
  const image=qrPixels(raw,5),decoded=jsQR(image.pixels,image.width,image.height,{inversionAttempts:'dontInvert'});
  assert.equal(decoded?.data,qrURL(raw));
  // The four-module quiet zone stays opaque white.
  assert.deepEqual([...image.pixels.slice(0,image.width*4)],Array(image.width*4).fill(255));
 }
 for(const bad of ['javascript:alert(1)','data:text/html,bad','https://name:password@example.com','example.com','x'.repeat(1025)])assert.throws(()=>qrURL(bad));
});
test('QR replacement changes only its own asset, preserves copies and roundtrips through validation',()=>{
 const id=ids(),first=insertQR(newDesign(),'https://example.com/one',pixel,id),copy=pasteSelection(first.document,clipboardPayload(first.document,first.ids),id);
 const replaced=insertQR(copy.document,'https://example.com/two',pixel,id,copy.ids[0]);
 const original=replaced.document.elements.find(e=>e.id===first.ids[0]),other=replaced.document.elements.find(e=>e.id===copy.ids[0]);
 assert.equal(original.qrURL,'https://example.com/one');assert.equal(other.qrURL,'https://example.com/two');assert.notEqual(original.assetId,other.assetId);
 assert.deepEqual(validateDocument(JSON.parse(JSON.stringify(replaced.document))),replaced.document);
 assert.equal(other.width,other.height);assert.deepEqual(other.crop,{x:0,y:0,width:1,height:1});
 assert.throws(()=>insertQR({...replaced.document,elements:replaced.document.elements.map(e=>e.id===other.id?{...e,locked:true}:e)},'https://example.com',pixel,id,other.id),/unlocked/);
});

const sample='1\r\n00:00:00,000 --> 00:00:02,500\r\nWelcome to Comvexa\r\n\r\n2\r\n00:00:03,000 --> 00:00:05,000\r\nMake something beautiful.';
test('SRT parsing and download preserve timed text; invalid, overlapping and out-of-duration cues are rejected',()=>{
 const cues=parseSRT(sample,10);assert.equal(cues.length,2);assert.equal(cues[0].end,2.5);assert.deepEqual(parseSRT(formatSRT(cues),10),cues);
 assert.deepEqual(validateCues([...cues].reverse(),10),cues);
 for(const bad of ['bad','1\n00:00:99,000 --> 00:00:02,000\nx','1\n00:00:01,000 --> 00:00:20,000\nx'])assert.throws(()=>parseSRT(bad,10));
 assert.throws(()=>validateCues([{start:0,end:3,text:'One'},{start:2,end:4,text:'Two'}],10),/overlap/);
 assert.throws(()=>validateCues(Array.from({length:41},(_,i)=>({start:i,end:i+.5,text:'Many'})),60),/40/);
 assert.throws(()=>parseSRT('x'.repeat(65537),10),/64 KB/);
});
test('caption layers retain exact timing and text through saves and portable backups; replacement and removal support undo',async()=>{
 const source={...newDesign('Caption test',1920,1080),video:blankVideo(10)},cues=parseSRT(sample,10),first=replaceCaptions(source,cues,ids());
 assert.deepEqual(documentCues(first.document),cues);assert(first.document.elements.every(e=>e.type==='text'&&e.caption&&e.timing&&e.textStyle.outlineColor==='#000000'));
 await designStore.save('caption-expansion',first.document,0);assert.deepEqual(documentCues((await designStore.load('caption-expansion')).document),cues);
 assert.deepEqual(parsePortable(portableEnvelope(first.document,[])).document,first.document);
 const removed=replaceCaptions(first.document,[],ids());assert.equal(removed.document.elements.length,0);assert.deepEqual(undo(commit(history(first.document),removed.document)).present,first.document);
 assert.throws(()=>validateDocument({...first.document,video:blankVideo(3)}),/caption ends/);
 assert.throws(()=>replaceCaptions(newDesign(),cues,ids()),/video project/);
 assert.throws(()=>replaceCaptions({...first.document,elements:first.document.elements.map(e=>({...e,locked:true}))},[],ids()),/Unlock/);
});
test('new creative tools are reachable through existing editor search',()=>{
 for(const [query,tool] of [['editable table','Tables'],['QR code','QR Codes'],['subtitles','Captions']])assert(searchCommands(query).some(c=>c.action.tool===tool));
});
