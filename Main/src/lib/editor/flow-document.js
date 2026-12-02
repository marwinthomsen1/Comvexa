import {makeElement,validateDocument} from './document.js';
import {FLOW_FORMATS,validateFlowSource} from './flow-source.js';
import {wrapText,approximateMeasure} from '../templates/fitting.js';
export function generateFlowDocument(input,idFactory=()=>crypto.randomUUID(),measure=approximateMeasure){
 const source=validateFlowSource(input),format=FLOW_FORMATS[source.format],margin=source.margin==='wide'?300:190,width=format.width-margin*2,bottom=format.height-margin,font=source.size*300/72,pages=[];let page,y=margin,number=0,previous='';
 function nextPage(){if(pages.length>=20)throw Error('This document needs more than 20 pages. Shorten it or use smaller text and margins.');page={id:idFactory(),name:`Page ${pages.length+1}`,canvas:{width:format.width,height:format.height,background:'#ffffff'},elements:[]};pages.push(page);y=margin;}
 nextPage();
 for(const block of source.blocks){
  if(block.type==='break'){nextPage();previous='break';number=0;continue;}
  if(block.type==='numbered'){number=previous==='numbered'?number+1:1;}else number=0;
  const heading=block.type==='heading',size=heading?font*1.65:font,lineHeight=heading?1.2:source.spacing,step=size*lineHeight,prefix=block.type==='bullet'?'• ':block.type==='numbered'?`${number}. `:'',indent=prefix?font*.7:0;
  const lines=wrapText(prefix+block.text,width-indent,size,source.font,heading?'bold':'normal',measure);
  // Keep a heading with at least two following body lines where possible.
  if(heading&&y>margin&&bottom-y<lines.length*step+font*source.spacing*2)nextPage();
  let at=0;
  while(at<lines.length){
   let count=Math.floor((bottom-y)/step);
   if(count<1||(lines.length-at>1&&count===1)){nextPage();continue;}
   count=Math.min(count,lines.length-at);
   if(lines.length-at-count===1&&count>2)count--;
   while(count>1&&lines.slice(at,at+count).join('\n').length>4800)count--;
   const text=lines.slice(at,at+count).join('\n');
   if(text.length>5000)throw Error('A line is too long to lay out safely.');
   page.elements.push({...makeElement('text',idFactory()),x:margin+indent,y,width:width-indent,height:count*step,text,fontFamily:source.font,fontSize:size,fontWeight:heading?'bold':'normal',lineHeight,fill:'#242433'});
   y+=count*step;at+=count;if(at<lines.length)nextPage();
  }
  y+=font*.55;previous=block.type;
 }
 if(source.numberPages)pages.forEach((p,i)=>p.elements.push({...makeElement('text',idFactory()),x:margin,y:format.height-margin*.65,width,height:40,text:String(i+1),fontFamily:source.font,fontSize:30,fontWeight:'normal',align:'center',fill:'#656575'}));
 const active=pages[0];
 return validateDocument({schemaVersion:3,pageVersion:1,name:source.title,flowSource:source,activePageId:active.id,pages,canvas:active.canvas,elements:active.elements,assets:{},bindings:[]});
}
export function flowHTML(input){
 const source=validateFlowSource(input),escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 let body='',list='';const close=()=>{if(list){body+=`</${list}>`;list='';}};
 for(const b of source.blocks){
  if(['bullet','numbered'].includes(b.type)){const tag=b.type==='bullet'?'ul':'ol';if(list!==tag){close();body+=`<${tag}>`;list=tag;}body+=`<li>${escape(b.text)}</li>`;continue;}
  close();body+=b.type==='break'?'<div class="page-break" aria-hidden="true"></div>':`<${b.type==='heading'?'h1':'p'}>${escape(b.text)}</${b.type==='heading'?'h1':'p'}>`;
 }close();
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(source.title)}</title><style>@page{size:${source.format==='a4'?'A4':'letter'};margin:${source.margin==='wide'?'1in':'.63in'}}body{max-width:760px;margin:40px auto;padding:0 24px;color:#242433;background:white;font:${source.size}pt/${source.spacing} '${source.font}',sans-serif}p,li{white-space:pre-wrap;overflow-wrap:anywhere}h1{font-size:1.65em;line-height:1.2;break-after:avoid;white-space:pre-wrap}p{margin:0 0 .55em}.page-break{break-after:page}@media print{body{max-width:none;margin:0;padding:0}}</style></head><body>${body}</body></html>`;
}
