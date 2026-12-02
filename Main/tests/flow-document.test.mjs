import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {DEFAULT_FLOW,validateFlowSource,textToFlowBlocks} from '../src/lib/editor/flow-source.js';
import {generateFlowDocument,flowHTML} from '../src/lib/editor/flow-document.js';
import {validateDocument,history,commit,undo} from '../src/lib/editor/document.js';
import {pageDocument,switchPage} from '../src/lib/editor/pages.js';
import {clipboardPayload} from '../src/lib/editor/clipboard.js';
import {designStore} from '../src/lib/editor/store.js';
import {portableEnvelope,parsePortable} from '../src/lib/connected/model.js';
import {searchCommands} from '../src/lib/workspace-ui/commands.js';
const ids=()=>{let n=0;return ()=>`flow-test-${++n}`;};
test('flowing documents paginate long text without losing content or crossing printable margins',()=>{
 const text='A long paragraph with readable words and details. '.repeat(90),source={...DEFAULT_FLOW,blocks:[{id:'long',type:'paragraph',text}]};
 const doc=generateFlowDocument(source,ids());assert(doc.pages.length>=2);
 const body=doc.pages.flatMap(p=>p.elements.filter(e=>e.align!=='center'));
 assert.equal(body.map(e=>e.text).join('').replace(/\s/g,''),text.replace(/\s/g,''));
 for(const p of doc.pages)for(const e of p.elements){assert(e.x>=190);assert(e.x+e.width<=p.canvas.width-190+.001);assert(e.y>=190);assert(e.y+e.height<=p.canvas.height);}
 assert.deepEqual(doc.flowSource,source);
 assert.equal(new Set(doc.pages.flatMap(p=>[p.id,...p.elements.map(e=>e.id)])).size,doc.pages.reduce((n,p)=>n+p.elements.length+1,0));
});
test('manual page breaks, list numbering and source settings survive generation and reload',()=>{
 const source={...DEFAULT_FLOW,format:'letter',font:'Georgia',size:14,margin:'wide',blocks:[{id:'one',type:'heading',text:'Heading'},{id:'two',type:'numbered',text:'First'},{id:'three',type:'numbered',text:'Second'},{id:'four',type:'break',text:''},{id:'five',type:'bullet',text:'A bullet'},{id:'six',type:'numbered',text:'Restarted'}]};
 const doc=generateFlowDocument(source,ids());assert.equal(doc.pages.length,2);assert.equal(doc.canvas.width,2550);assert.equal(doc.canvas.height,3300);
 assert(doc.pages[0].elements.some(e=>e.text==='1. First'));assert(doc.pages[0].elements.some(e=>e.text==='2. Second'));
 assert(doc.pages[1].elements.some(e=>e.text==='• A bullet'));assert(doc.pages[1].elements.some(e=>e.text==='1. Restarted'));
 assert.deepEqual(validateDocument(JSON.parse(JSON.stringify(doc))),doc);
 assert.equal(switchPage(doc,doc.pages[1].id).flowSource.font,'Georgia');
 assert(doc.pages.every(p=>p.elements.some(e=>e.text===String(doc.pages.indexOf(p)+1)&&e.align==='center')));
});
test('source survives actual storage, portable projects and undo; page selections do not copy unrelated source text',async()=>{
 const doc=generateFlowDocument(DEFAULT_FLOW,ids());await designStore.save('flow-document-test',doc,0);
 assert.deepEqual((await designStore.load('flow-document-test')).document,doc);
 assert.deepEqual(parsePortable(portableEnvelope(doc,[])).document,doc);
 const changed=generateFlowDocument({...DEFAULT_FLOW,title:'Changed',size:18},ids());assert.deepEqual(undo(commit(history(doc),changed)).present,doc);
 assert.equal(pageDocument(doc,doc.pages[0]).flowSource,undefined);
 const snippet=clipboardPayload(doc,[doc.elements[0].id]);assert.equal(snippet.document.flowSource,undefined);assert.equal(snippet.document.elements.length,1);
});
test('import preserves paragraph source and HTML export is semantic and escapes executable markup',()=>{
 const blocks=textToFlowBlocks('First paragraph\r\n\r\nSecond paragraph',ids());assert.equal(blocks.length,2);assert.equal(blocks[1].text,'Second paragraph');
 const html=flowHTML({...DEFAULT_FLOW,title:'<bad & title>',blocks:[{id:'a',type:'heading',text:'<script>alert(1)</script>'},{id:'b',type:'bullet',text:'One & two'},{id:'c',type:'paragraph',text:'Last paragraph'}]});
 assert(html.includes('<h1>&lt;script&gt;alert(1)&lt;/script&gt;</h1>'));assert(!html.includes('<script>'));
 assert(html.includes('<ul><li>One &amp; two</li></ul><p>Last paragraph</p>'));assert(html.includes('<title>&lt;bad &amp; title&gt;</title>'));
 assert(searchCommands('document writer').some(c=>c.action.tool==='Documents'));
});
test('limits fail explicitly instead of silently dropping text, sections or pages',()=>{
 for(const patch of [{font:'untrusted font'},{format:'__proto__'},{size:NaN},{spacing:10},{blocks:[{id:'a',type:'paragraph',text:'x'.repeat(5001)}]},{blocks:[{id:'a',type:'paragraph',text:'a'},{id:'a',type:'paragraph',text:'b'}]}])assert.throws(()=>validateFlowSource({...DEFAULT_FLOW,...patch}));
 assert.throws(()=>textToFlowBlocks('x'.repeat(50001),ids()));
 const blocks=Array.from({length:21},(_,i)=>({id:`page-${i}`,type:'break',text:''}));assert.throws(()=>generateFlowDocument({...DEFAULT_FLOW,blocks},ids()),/20 pages/);
 const word='W'.repeat(4990),doc=generateFlowDocument({...DEFAULT_FLOW,size:18,blocks:[{id:'word',type:'paragraph',text:word}]},ids());
 assert.equal(doc.pages.flatMap(p=>p.elements.filter(e=>e.align!=='center')).map(e=>e.text).join('').replaceAll('\n',''),word);
});
