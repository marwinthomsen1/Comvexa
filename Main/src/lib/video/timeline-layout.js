// Static decoration groups occupy one timeline row instead of one row per cell/shape.
export function timelineOverlays(doc){
 const units=new Map(),duration=doc.video?.duration||0;
 for(const e of doc.elements){
  if(e.hidden)continue;
  const id=e.groupId||e.id;
  let unit=units.get(id);
  if(!unit){unit={id,ids:[],label:e.type==='text'?e.text.slice(0,40):e.drawing?'Drawing':e.type==='image'?'Image':'Graphic',start:e.timing?.start??0,end:e.timing?.end??duration,group:!!e.groupId};units.set(id,unit);}
  unit.ids.push(e.id);unit.start=Math.min(unit.start,e.timing?.start??0);unit.end=Math.max(unit.end,e.timing?.end??duration);
  if(e.tableData)unit.label='Table';else if(e.chartData)unit.label='Chart';
 }
 return [...units.values()].map(unit=>({...unit,label:unit.group?`${['Table','Chart'].includes(unit.label)?unit.label:'Group'} · ${unit.ids.length} layers`:unit.label}));
}
