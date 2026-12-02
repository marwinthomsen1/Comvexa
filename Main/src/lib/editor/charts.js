import {makeElement, validateDocument} from './document.js';
import {validateChart, chartDomain, chartNumber} from './chart-data.js';
import {parseCSV} from '../premium/bulk.js';

export function chartCSV(rows) {
  return 'Label,Value\n' + rows.map(r => `"${r.label.replaceAll('"', '""')}",${r.value}`).join('\n');
}

export function parseChartCSV(input) {
  const parsed = parseCSV(input);
  if (parsed.headers.length !== 2 || parsed.rows.length < 2 || parsed.rows.length > 12) throw Error('Use two columns (label and value), a heading row, and 2–12 data rows.');
  return parsed.rows.map(row => {
    const label = row[parsed.headers[0]].trim(), raw = row[parsed.headers[1]].trim();
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)) throw Error(`Enter a plain number for “${label || 'unnamed row'}”.`);
    const value = Number(raw);
    if (!label || label.length > 32 || [...label].some(c=>c.charCodeAt(0)<32) || !Number.isFinite(value) || Math.abs(value) > 1e12) throw Error('Labels must be 1–32 characters and numbers must be within ±1 trillion.');
    return {label, value};
  });
}

export function selectedChart(doc, ids) {
  const chosen = doc.elements.filter(e => ids.includes(e.id));
  if (!chosen.length || !chosen[0].groupId || chosen.some(e => e.groupId !== chosen[0].groupId)) return null;
  return doc.elements.find(e => e.groupId === chosen[0].groupId && e.chartData) || null;
}

export function buildChartElements(input, box, groupId, idFactory) {
  const data = validateChart(input), {x, y, width: w, height: h} = box;
  if (![x,y,w,h].every(Number.isFinite) || w < 240 || h < 180 || w > 4096 || h > 4096) throw Error('Charts need an unrotated area of at least 240 × 180 px and at most 4096 × 4096 px.');
  const elements = [], font = Math.max(6, Math.min(22, w / 40, h / 24));
  function rect(px, py, width, height, fill, extras = {}) {
    elements.push({...makeElement('rect', idFactory()), groupId, x:x+px, y:y+py, width:Math.max(2,width), height:Math.max(2,height), cornerRadius:0, fill, ...extras});
  }
  function text(value, px, py, width, height, extras = {}) {
    elements.push({...makeElement('text', idFactory()), groupId, x:x+px, y:y+py, width, height, text:value, fontFamily:'Arial', fontWeight:'normal', lineHeight:1.1, fill:data.ink, ...extras, fontSize:Math.max(6,extras.fontSize??font)});
  }
  // Transparent frame retains the data and the chart's transform without covering existing artwork.
  rect(0, 0, w, h, data.color, {opacity:0, chartData:data});
  text(data.title, w*.03, h*.025, w*.94, h*.12, {fontSize:font*1.4, fontWeight:'bold'});
  const [min,max] = chartDomain(data.rows), ratio = value => (value-min)/(max-min);
  const valueLabel = value => chartNumber(value)+data.suffix;
  const n = data.rows.length;
  if(['pie','donut'].includes(data.type)){
    const total=data.rows.reduce((sum,r)=>sum+r.value,0),r=Math.min(w*.25,h*.33),cx=w*.29,cy=h*.57,palette=[data.color,'#c54cda','#ed658f','#ef9d4f','#42b9a3','#488ad8','#a277d3','#d287ac','#8eaa53','#5cbad1','#ce735e','#8585d8'];let angle=0;
    data.rows.forEach((row,i)=>{const end=angle+row.value/total*360;if(row.value>0&&end-angle>1e-9)elements.push({...makeElement('rect',idFactory()),groupId,x:x+cx-r,y:y+cy-r,width:r*2,height:r*2,fill:palette[i%palette.length],stroke:'#ffffff',strokeWidth:1,cornerRadius:0,chartSlice:{start:angle,end:Math.min(360,end),inner:data.type==='donut'?.58:0}});angle=Math.min(360,end);const py=h*.23+i*h*.62/n;rect(w*.6,py+font*.15,font*.7,font*.7,palette[i%palette.length]);text(row.label,w*.64,py,w*.33,h*.62/n,{fontSize:Math.min(font,h*.38/n)});text(`${chartNumber(row.value)}${data.suffix} · ${(row.value/total*100).toFixed(1)}%`,w*.64,py+font*.9,w*.33,h*.62/n,{fontSize:Math.min(font*.72,h*.3/n)});});
    return elements;
  }
  if (data.type === 'bar') {
    const left=w*.25, right=w*.83, top=h*.2, bottom=h*.86, span=right-left, row=(bottom-top)/n;
    for(let i=0;i<=4;i++) {
      const px=left+span*i/4;
      rect(px,top,1,bottom-top,data.ink,{opacity:.12});
      text(valueLabel(min+(max-min)*i/4),px-w*.075,bottom+h*.04,w*.15,h*.07,{align:'center',fontSize:font*.8});
    }
    rect(left+ratio(0)*span,top,1,bottom-top,data.ink,{opacity:.5});
    data.rows.forEach((r,i) => {
      const py=top+i*row;
      text(r.label,w*.025,py+row*.17,w*.205,row*.7,{align:'right',fontSize:Math.min(font,row*.55)});
      if(r.value!==0) rect(left+Math.min(ratio(0),ratio(r.value))*span,py+row*.18,Math.abs(ratio(r.value)-ratio(0))*span,row*.62,data.color);
      text(valueLabel(r.value),right+w*.015,py+row*.17,w*.145,row*.7,{fontSize:Math.min(font,row*.55)});
    });
  } else {
    const left=w*.14, right=w*.96, top=h*.23, bottom=h*.8, span=bottom-top, column=(right-left)/n;
    const py = value => bottom-ratio(value)*span;
    for(let i=0;i<=4;i++) {
      const y=bottom-span*i/4;
      rect(left,y,right-left,1,data.ink,{opacity:.12});
      text(valueLabel(min+(max-min)*i/4),0,y-font*.5,w*.125,font*1.4,{align:'right',fontSize:font*.8});
    }
    rect(left,py(0),right-left,1,data.ink,{opacity:.5});
    data.rows.forEach((r,i) => {
      const cx=left+column*(i+.5), cy=py(r.value);
      if(data.type==='column' && r.value!==0) rect(cx-column*.3,Math.min(cy,py(0)),column*.6,Math.abs(cy-py(0)),data.color);
      if(data.type==='line') {
        if(i>0) {
          const previous=data.rows[i-1], dx=column, dy=cy-py(previous.value);
          rect(cx-column,py(previous.value),Math.hypot(dx,dy),Math.max(1,font*.12),data.color,{rotation:Math.atan2(dy,dx)*180/Math.PI});
        }
        elements.push({...makeElement('ellipse',idFactory()),groupId,x:x+cx-font*.18,y:y+cy-font*.18,width:Math.max(1,font*.36),height:Math.max(1,font*.36),fill:data.color});
      }
      text(r.label,left+column*i,bottom+h*.045,column*.96,h*.12,{align:'center',fontSize:Math.min(font,column*.12)});
      text(valueLabel(r.value),left+column*i,cy-font*1.5,column,font*1.4,{align:'center',fontSize:Math.min(font*.8,column*.14)});
    });
  }
  return elements;
}

export function insertChart(doc, input, idFactory = () => crypto.randomUUID(), replaceId = null) {
  let box = {x:doc.canvas.width*.08,y:doc.canvas.height*.15,width:doc.canvas.width*.84,height:doc.canvas.height*.65};
  let groupId = idFactory(), before = doc.elements, index = before.length;
  if(replaceId) {
    const anchor=doc.elements.find(e=>e.id===replaceId && e.chartData && e.groupId);
    if(!anchor) throw Error('Select the original chart group again.');
    const members=doc.elements.filter(e=>e.groupId===anchor.groupId);
    if(members.some(e=>e.locked || e.hidden)) throw Error('Unlock and show every chart layer before updating its data.');
    if(anchor.rotation!==0) throw Error('Reset the chart rotation to 0° before updating its data.');
    groupId=anchor.groupId;
    box={x:anchor.x,y:anchor.y,width:anchor.width,height:anchor.height};
    index=before.findIndex(e=>e.groupId===groupId);
    before=before.filter(e=>e.groupId!==groupId);
  }
  const elements=buildChartElements(input,box,groupId,idFactory);
  if(before.length+elements.length>100) throw Error('This chart would exceed the 100-layer page limit. Use fewer rows or add a new page.');
  const document=validateDocument({...doc,schemaVersion:Math.max(2,doc.schemaVersion),elements:[...before.slice(0,index),...elements,...before.slice(index)]});
  return {document,ids:elements.map(e=>e.id)};
}
