import {validateDocument} from '../editor/document.js';
import {pageSnapshots,pageDocument} from '../editor/pages.js';
export function nativePowerPointElement(e){if(e.hidden||e.opacity===0)return 'skip';if(e.blendMode&&e.blendMode!=='source-over'||e.chartSlice||e.drawing||e.graphicKind||e.fillEffect)return 'image';if(e.type==='text')return e.textLayout&&e.textLayout.mode!=='normal'||e.textStyle&&e.textStyle.effect!=='none'?'image':'text';if(e.type==='image'){const c=e.crop;if(e.photoFrame||e.photoStyle&&Object.values(e.photoStyle).some(v=>v!==0)||c&&(c.x!==0||c.y!==0||c.width!==1||c.height!==1))return 'image';return 'photo';}return 'shape';}
export function powerPointBox(e,scale,offsetX=0,offsetY=0){const a=e.rotation*Math.PI/180,cx=e.x+Math.cos(a)*e.width/2-Math.sin(a)*e.height/2,cy=e.y+Math.sin(a)*e.width/2+Math.cos(a)*e.height/2;return {x:offsetX+(cx-e.width/2)*scale,y:offsetY+(cy-e.height/2)*scale,w:e.width*scale,h:e.height*scale,rotate:(e.rotation+360)%360};}
export async function exportPowerPoint(input,{mode='editable',notes=false,render,onProgress=()=>{},Pptx}={}){
 const doc=validateDocument(input),pages=pageSnapshots(doc);if(!['editable','image'].includes(mode))throw Error('Choose editable objects or slide images.');if(pages.reduce((sum,p)=>sum+p.canvas.width*p.canvas.height,0)>100*1024*1024)throw Error('This presentation exceeds the 100-megapixel export limit.');
 const Constructor=Pptx||(await import('pptxgenjs')).default,pptx=new Constructor(),long=Math.max(pages[0].canvas.width,pages[0].canvas.height),slideW=pages[0].canvas.width/long*13.333,slideH=pages[0].canvas.height/long*13.333;
 pptx.defineLayout({name:'COMVEXA',width:slideW,height:slideH});pptx.layout='COMVEXA';pptx.author='Comvexa';pptx.subject='Exported artwork';pptx.title=doc.name;pptx.company='';pptx.lang='en-US';
 const stats={slides:pages.length,text:0,shapes:0,images:0};let rendered=0,rasterBytes=0;
 async function bitmap(slide,snapshot,options){if(!render)throw Error('This artwork needs the browser renderer.');if(++rendered>200)throw Error('Too many complex layers. Choose slide images for this export.');const data=await render(snapshot);rasterBytes+=data.length;if(rasterBytes>100*1024*1024)throw Error('PowerPoint artwork exceeds 100 MB. Export fewer pages.');slide.addImage({data,...options});stats.images++;}
 for(let i=0;i<pages.length;i++){
  const p=pages[i],snapshot=pageDocument(doc,p),slide=pptx.addSlide(),scale=Math.min(slideW/p.canvas.width,slideH/p.canvas.height),x=(slideW-p.canvas.width*scale)/2,y=(slideH-p.canvas.height*scale)/2,area={x,y,w:p.canvas.width*scale,h:p.canvas.height*scale};
  onProgress(`Preparing slide ${i+1} of ${pages.length}…`);slide.background={color:p.canvas.background.slice(1)};if(notes&&p.notes)slide.addNotes(p.notes);
  if(mode==='image'){await bitmap(slide,snapshot,area);continue;}
  if(p.canvas.fillEffect)await bitmap(slide,{...snapshot,elements:[]},area);
  for(const e of p.elements){const kind=nativePowerPointElement(e);if(kind==='skip')continue;const box=powerPointBox(e,scale,x,y),transparency=Math.round((1-e.opacity)*100);
   if(kind==='text'){slide.addText(e.text,{...box,fontFace:e.fontFamily,fontSize:e.fontSize*scale*72,bold:e.fontWeight==='bold'||Number(e.fontWeight)>=600,italic:e.textStyle?.italic||false,underline:e.textStyle?.underline||false,charSpacing:(e.textStyle?.letterSpacing||0)*scale*72,color:e.fill.slice(1),transparency,align:e.align,valign:'top',margin:0,breakLine:false,lineSpacingMultiple:e.lineHeight,fit:'resize',objectName:'Editable text'});stats.text++;}
   else if(kind==='shape'){slide.addShape(e.type==='ellipse'?'ellipse':e.cornerRadius?'roundRect':'rect',{...box,fill:{color:e.fill.slice(1),transparency},line:{color:e.stroke.slice(1),transparency:e.strokeWidth?transparency:100,width:e.strokeWidth*scale*72},radius:e.cornerRadius*scale,objectName:'Editable shape'});stats.shapes++;}
   else if(kind==='photo'){slide.addImage({...box,data:doc.assets[e.assetId].src,transparency,altText:'Design image'});stats.images++;}
   else await bitmap(slide,{...snapshot,canvas:{...snapshot.canvas,transparent:true},elements:[e]},area);
  }
 }
 const blob=await pptx.write({outputType:'blob',compression:true});return {blob,stats};
}
