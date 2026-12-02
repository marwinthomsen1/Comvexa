import test from 'node:test';
import assert from 'node:assert/strict';
import {newDesign,validateDocument,history,commit,undo,makeElement} from '../src/lib/editor/document.js';
import {DEFAULT_CHART,validateChart,chartDomain,CHART_TYPES} from '../src/lib/editor/chart-data.js';
import {chartCSV,parseChartCSV,insertChart,selectedChart,buildChartElements} from '../src/lib/editor/charts.js';
import {clipboardPayload,pasteSelection} from '../src/lib/editor/clipboard.js';
import {addPage,switchPage} from '../src/lib/editor/pages.js';
import {moveSelection,transformSelection,ungroupSelection} from '../src/lib/editor/selection.js';
const factory=()=>{let n=0;return ()=>`chart-test-${++n}`;};
const data=rows=>({...DEFAULT_CHART,rows});

test('CSV preserves commas and quotes; malformed and out-of-range numbers are rejected',()=>{
 const rows=[{label:'Shop, Manila',value:-25.5},{label:'A "quoted" label',value:12}];
 assert.deepEqual(parseChartCSV(chartCSV(rows)),rows);
 assert.deepEqual(parseChartCSV('\uFEFFCategory,Count\r\nA,1e2\r\nB,.5'),[{label:'A',value:100},{label:'B',value:.5}]);
 for(const text of ['Label,Value\nA,\nB,3','Label,Value\nA,Infinity\nB,3','Label,Value\nA,0x10\nB,3','Label,Value\nA,1e99\nB,3','Label,Value\nA,1','Label,Value\n"a,1\nb,2','Label,Value,Extra\nA,1,2\nB,3,4'])assert.throws(()=>parseChartCSV(text));
 assert.throws(()=>parseChartCSV('x'.repeat(65537)));
 assert.throws(()=>parseChartCSV(chartCSV(Array.from({length:13},(_,i)=>({label:`Row ${i}`,value:i})))));
});

test('chart scale includes zero for positive, negative, mixed and empty-magnitude series',()=>{
 assert.deepEqual(chartDomain([{value:5},{value:10}]),[0,10]);
 assert.deepEqual(chartDomain([{value:-5},{value:-10}]),[-10,0]);
 assert.deepEqual(chartDomain([{value:-5},{value:10}]),[-5,10]);
 assert.deepEqual(chartDomain([{value:0},{value:0}]),[0,1]);
 for(const patch of [{rows:[{label:'a',value:NaN},{label:'b',value:1}]},{color:'red'},{type:'radar'},{title:'a\nb'},{rows:[{label:'',value:1},{label:'b',value:2}]}])assert.throws(()=>validateChart({...DEFAULT_CHART,...patch}));
});

test('Cartesian chart types validate with signed, zero and tiny data; metadata survives JSON save',()=>{
 for(const type of CHART_TYPES.filter(type=>!['pie','donut'].includes(type)))for(const values of [[1,2,3],[-2,-1,-3],[-2,0,3],[0,0,0],[1e-10,2e-10],[-1e12,1e12]]) {
   const input={...DEFAULT_CHART,type,rows:values.map((value,i)=>({label:`Row ${i}`,value}))};
   const {document,ids}=insertChart(newDesign(),input,factory());
   const reopened=validateDocument(JSON.parse(JSON.stringify(document)));
   assert.deepEqual(selectedChart(reopened,ids).chartData,input);
   assert(reopened.elements.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)&&e.width>=1&&e.height>=1));
 }
 const many={...DEFAULT_CHART,type:'line',rows:Array.from({length:12},(_,i)=>({label:`Label ${i}`,value:i%2?-i:i}))};
 assert(buildChartElements(many,{x:0,y:0,width:240,height:180},'group',factory()).length<100);
});

test('bar lengths have the right sign and zero produces no visible bar',()=>{
 const input=data([{label:'Negative',value:-10},{label:'Zero',value:0},{label:'Positive',value:20}]);
 const {document}=insertChart(newDesign(),input,factory());
 const bars=document.elements.filter(e=>e.type==='rect' && e.fill===input.color && e.opacity===1);
 assert.equal(bars.length,2);assert(Math.abs(bars[1].width/bars[0].width-2)<1e-8);
 assert(Math.abs(bars[0].x+bars[0].width-bars[1].x)<1e-8);
});

test('updates retain stacking and moved/scaled position, and undo restores the complete old data',()=>{
 const id=factory(),under=makeElement('rect','under'),over=makeElement('rect','over');
 const original=insertChart({...newDesign(),elements:[under]},DEFAULT_CHART,id);
 let doc=validateDocument({...original.document,elements:[...original.document.elements,over]});
 doc=moveSelection(doc,original.ids,30,20);
 doc=transformSelection(doc,original.ids,{scale:.9});
 const anchor=selectedChart(doc,original.ids),changed={...DEFAULT_CHART,type:'column',title:'Updated'};
 const result=insertChart(doc,changed,id,anchor.id),next=selectedChart(result.document,result.ids);
 assert.equal(result.document.elements[0].id,'under');assert.equal(result.document.elements.at(-1).id,'over');
 assert.equal(next.x,anchor.x);assert.equal(next.y,anchor.y);assert.equal(next.width,anchor.width);
 assert.deepEqual(next.chartData,changed);
 assert.deepEqual(undo(commit(history(doc),result.document)).present,doc);
 assert.throws(()=>insertChart({...doc,elements:doc.elements.map(e=>e.id===anchor.id?{...e,locked:true}:e)},changed,id,anchor.id),/Unlock/);
 const rotated=transformSelection(doc,original.ids,{rotation:30});
 assert.throws(()=>insertChart(rotated,changed,id,anchor.id),/rotation/);
 assert.equal(selectedChart(ungroupSelection(doc,original.ids),original.ids),null);
});

test('copied charts have independent groups and data; pages retain the dataset',()=>{
 const id=factory(),first=insertChart(newDesign(),DEFAULT_CHART,id);
 const copied=pasteSelection(first.document,clipboardPayload(first.document,first.ids),id);
 const firstAnchor=selectedChart(copied.document,first.ids),copyAnchor=selectedChart(copied.document,copied.ids);
 assert.notEqual(firstAnchor.groupId,copyAnchor.groupId);
 const updated=insertChart(copied.document,{...DEFAULT_CHART,title:'Copy only'},id,copyAnchor.id);
 assert.equal(selectedChart(updated.document,first.ids).chartData.title,DEFAULT_CHART.title);
 let pages=addPage(first.document,'second',{duplicate:true},id);
 assert.equal(selectedChart(pages,pages.elements.map(e=>e.id)).chartData.title,DEFAULT_CHART.title);
 pages=switchPage(pages,'page-1');assert.deepEqual(selectedChart(pages,first.ids).chartData,DEFAULT_CHART);
});

test('invalid imports, small canvases and layer overflow leave the source unchanged',()=>{
 const doc=newDesign(),snapshot=JSON.stringify(doc);
 assert.throws(()=>insertChart(doc,{...DEFAULT_CHART,color:'url(bad)'},factory()));
 assert.equal(JSON.stringify(doc),snapshot);
 assert.throws(()=>insertChart(newDesign('Small',64,64),DEFAULT_CHART,factory()),/at least/);
 const busy={...doc,elements:Array.from({length:90},(_,i)=>makeElement('rect',`existing-${i}`))};
 assert.throws(()=>insertChart(busy,DEFAULT_CHART,factory()),/100-layer/);
 assert.equal(busy.elements.length,90);
 const chart=insertChart(doc,DEFAULT_CHART,factory());
 const bad=JSON.parse(JSON.stringify(chart.document));bad.elements[0].chartData.rows[0].value='123';
 assert.throws(()=>validateDocument(bad));
});
