import test from 'node:test';
import assert from 'node:assert/strict';
import {timelineOverlays} from '../src/lib/video/timeline-layout.js';
import {fitZoom} from '../src/lib/workspace-ui/navigation.js';
test('decorative groups use one timeline row without losing layer membership or timing coverage',()=>{
 const doc={video:{duration:10},elements:[
  {id:'frame',type:'rect',groupId:'table',tableData:{}},
  {id:'label',type:'text',text:'Price',groupId:'table'},
  {id:'value',type:'text',text:'₱275',groupId:'table'},
  {id:'caption',type:'text',text:'Hello',timing:{start:1,end:3}},
  {id:'hidden',type:'rect',hidden:true},
 ]};
 const units=timelineOverlays(doc);assert.equal(units.length,2);
 assert.deepEqual(units[0].ids,['frame','label','value']);assert.equal(units[0].label,'Table · 3 layers');assert.equal(units[0].start,0);assert.equal(units[0].end,10);
 assert.equal(units[1].label,'Hello');assert.equal(units[1].start,1);assert.equal(units[1].end,3);
});
test('timed group rows include every visible member while separate objects stay separate',()=>{
 const units=timelineOverlays({video:{duration:12},elements:[{id:'a',type:'rect',groupId:'g',timing:{start:2,end:4}},{id:'b',type:'rect',groupId:'g',timing:{start:1,end:6}},{id:'c',type:'image'},{id:'d',type:'image'}]});
 assert.equal(units.length,3);assert.equal(units[0].start,1);assert.equal(units[0].end,6);assert.equal(units[0].label,'Group · 2 layers');
});
test('canvas fit keeps useful artwork size in short windows and adapts to available panel space',()=>{
 const zoom=fitZoom(1080,1080,900,400);assert(zoom*1080>=360);assert(zoom*1080<400);
 assert(fitZoom(1080,1080,1200,700)>fitZoom(1080,1080,900,400));
 assert.equal(fitZoom(100,100,1000,700),1);assert(fitZoom(1080,1080,150,150)>0);
});
