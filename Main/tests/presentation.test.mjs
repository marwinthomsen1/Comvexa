import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {newDesign,validateDocument,history,commit,undo} from '../src/lib/editor/document.js';
import {setPageNotes,addPage,switchPage,reorderPage,removePage,pageDocument} from '../src/lib/editor/pages.js';
import {portableEnvelope,parsePortable} from '../src/lib/connected/model.js';
import {designStore} from '../src/lib/editor/store.js';
import {searchCommands} from '../src/lib/workspace-ui/commands.js';
test('notes migrate older artwork safely, follow page identity, duplicate only with the source, and support undo',()=>{
 const old=newDesign(),notes='Opening remarks\nWelcome everyone 👋';
 let doc=setPageNotes(old,'page-1',notes);
 assert.equal(old.pages,undefined);assert.deepEqual(doc.elements,old.elements);
 assert.deepEqual(undo(commit(history(old),doc)).present,old);
 doc=addPage(doc,'second',{duplicate:true});assert.equal(doc.pages[1].notes,notes);
 doc=setPageNotes(doc,'second','Second slide');
 doc=addPage(doc,'blank');assert.equal(doc.pages[2].notes,undefined);
 doc=reorderPage(doc,'second','page-1');doc=switchPage(doc,'page-1');
 assert.equal(doc.pages.find(p=>p.id==='page-1').notes,notes);
 assert.equal(doc.pages.find(p=>p.id==='second').notes,'Second slide');
 doc=removePage(doc,'second');assert.equal(doc.pages.find(p=>p.id==='page-1').notes,notes);
 assert.deepEqual(validateDocument(JSON.parse(JSON.stringify(doc))),doc);
 assert.equal(pageDocument(doc,doc.pages[0]).notes,undefined);
});
test('notes survive actual project storage and portable backups; malformed values fail validation',async()=>{
 let doc=setPageNotes(newDesign('Notes test'),'page-1','Talk through the chart.');
 await designStore.save('speaker-notes-test',doc,0);
 const saved=await designStore.load('speaker-notes-test');
 assert.deepEqual(saved.document,doc);
 assert.deepEqual(parsePortable(portableEnvelope(doc,[])).document,doc);
 for(const invalid of [null,{},['bad'],1,'x'.repeat(5001)]){
  assert.throws(()=>setPageNotes(doc,'page-1',invalid));
  assert.throws(()=>validateDocument({...doc,pages:doc.pages.map(p=>({...p,notes:invalid}))}));
 }
 assert.throws(()=>setPageNotes(doc,'missing','Hello'));
 doc=setPageNotes(doc,'page-1','');assert.equal(doc.pages[0].notes,'');
});
test('slideshow and notes are discoverable through the editor command search',()=>{
 assert.equal(searchCommands('slideshow')[0].action.workspace,'present');
 assert(searchCommands('speaker notes').some(c=>c.action.tool==='Notes'));
 assert.equal(searchCommands('data chart')[0].action.tool,'Charts');
});
