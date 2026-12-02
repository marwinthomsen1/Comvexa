import {makeElement,validateDocument} from './document.js';
import {validateTable} from './table-data.js';
import {fitText,approximateMeasure} from '../templates/fitting.js';
export function selectedTable(doc,ids){
 const chosen=doc.elements.filter(e=>ids.includes(e.id));
 if(!chosen.length||!chosen[0].groupId||chosen.some(e=>e.groupId!==chosen[0].groupId))return null;
 const anchors=doc.elements.filter(e=>e.groupId===chosen[0].groupId&&e.tableData);
 return anchors.length===1?anchors[0]:null;
}
export function insertTable(doc,input,idFactory=()=>crypto.randomUUID(),replaceId=null,measure=approximateMeasure){
 const data=validateTable(input);let box={x:doc.canvas.width*.08,y:doc.canvas.height*.2,width:doc.canvas.width*.84,height:Math.min(doc.canvas.height*.65,data.cells.length*doc.canvas.width*.085)},groupId=idFactory(),before=doc.elements,index=before.length;
 if(replaceId){
  const anchor=before.find(e=>e.id===replaceId&&e.tableData&&e.groupId);
  if(!anchor)throw Error('Select the original table group again.');
  const members=before.filter(e=>e.groupId===anchor.groupId);
  if(members.some(e=>e.locked||e.hidden))throw Error('Unlock and show every table layer before updating.');
  if(members.filter(e=>e.tableData).length!==1)throw Error('Separate the table from other tables before updating.');
  if(anchor.rotation!==0)throw Error('Reset the table rotation to 0° before updating.');
  box={x:anchor.x,y:anchor.y,width:anchor.width,height:anchor.height};groupId=anchor.groupId;index=before.findIndex(e=>e.groupId===groupId);before=before.filter(e=>e.groupId!==groupId);
 }
 if(box.width<240||box.height<100)throw Error('Tables need at least 240 × 100 px. Use a larger page or table.');
 const cw=box.width/data.cells[0].length,ch=box.height/data.cells.length,pad=Math.min(14,cw*.06,ch*.15),font=Math.min(32,ch*.35),elements=[{...makeElement('rect',idFactory()),...box,groupId,opacity:0,tableData:data}];
 data.cells.forEach((row,r)=>row.forEach((value,c)=>{
  const x=box.x+c*cw,y=box.y+r*ch,isHeader=data.header&&r===0;
  elements.push({...makeElement('rect',idFactory()),groupId,x,y,width:cw,height:ch,cornerRadius:0,fill:isHeader?data.color:r%2?'#ffffff':'#f5f3fa',stroke:'#d8d2e4',strokeWidth:1});
  const fitting=fitText(value,{width:cw-pad*2,height:ch-pad*2},{font:'Arial',weight:isHeader?'bold':'normal',max:font,min:6,lineHeight:1.15,measure});
  if(fitting.overflow)throw Error(`Text in row ${r+1}, column ${c+1} does not fit. Shorten it or enlarge the table.`);
  elements.push({...makeElement('text',idFactory()),groupId,x:x+pad,y:y+pad,width:cw-pad*2,height:ch-pad*2,text:value,fontFamily:'Arial',fontSize:fitting.fontSize,fontWeight:isHeader?'bold':'normal',fill:isHeader?'#ffffff':data.ink});
 }));
 if(before.length+elements.length>100)throw Error('This table would exceed the 100-layer page limit. Use fewer cells or add a new page.');
 const document=validateDocument({...doc,schemaVersion:Math.max(2,doc.schemaVersion),elements:[...before.slice(0,index),...elements,...before.slice(index)]});
 return {document,ids:elements.map(e=>e.id)};
}
