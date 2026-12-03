import test from 'node:test';
import assert from 'node:assert/strict';
import {newDesign,makeElement,validateDocument,history,commit,undo} from '../src/lib/editor/document.js';
import {groupSelection} from '../src/lib/editor/selection.js';
import {moveLayer,adjacentLayer,layerCanMove} from '../src/lib/editor/layer-order.js';

const make=()=>validateDocument({...newDesign('Layers'),elements:['one','two','three','four'].map(id=>makeElement('rect',id))});
const ids=doc=>doc.elements.map(element=>element.id);
test('drag placements respect the reversed panel order and undo preserves the original',()=>{
 const doc=make(),moved=moveLayer(doc,'one','three','above');
 assert.deepEqual(ids(moved),['two','three','one','four']);
 assert.deepEqual(ids(moveLayer(moved,'four','two','below')),['four','two','three','one']);
 assert.deepEqual(ids(undo(commit(history(doc),moved)).present),ids(doc));
 assert.equal(moveLayer(doc,'one','one','above'),doc);
 assert.equal(adjacentLayer(doc,'four',-1),null);
 assert.equal(adjacentLayer(doc,'four',1),'three');
});
test('group members travel together and protected groups are not moved',()=>{
 const group=groupSelection(make(),['two','three'],'group-a');
 const moved=moveLayer(group,'two','four','above');
 assert.deepEqual(ids(moved),['one','four','two','three']);
 assert.equal(moveLayer(group,'two','three','above'),group);
 const locked=validateDocument({...group,elements:group.elements.map(element=>element.id==='three'?{...element,locked:true}:element)});
 assert.equal(layerCanMove(locked,'two'),false);
 assert.equal(moveLayer(locked,'two','four','above'),locked);
});
