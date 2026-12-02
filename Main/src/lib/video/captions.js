import {makeElement,validateDocument} from '../editor/document.js';
import {VIDEO_LIMITS,validateTiming} from './document.js';
import {fitText,approximateMeasure} from '../templates/fitting.js';
import {effectStyle} from '../typography/style.js';
export const CAPTION_LIMIT=40;
export function validateCues(cues,duration=VIDEO_LIMITS.duration){
 if(!Array.isArray(cues)||cues.length>CAPTION_LIMIT)throw Error('Use at most 40 captions.');
 const sorted=cues.map(c=>{const timing=validateTiming(c);if(timing.end>duration+.001||typeof c.text!=='string'||!c.text.trim()||c.text.length>300)throw Error('Captions need 1–300 characters and must fit within the video duration.');return {...timing,text:c.text.trim()};}).sort((a,b)=>a.start-b.start);
 for(let i=1;i<sorted.length;i++)if(sorted[i].start<sorted[i-1].end-.001)throw Error('Caption times cannot overlap. Adjust the start and end times.');
 return sorted;
}
function timestamp(text){const match=/^(?:(\d{1,2}):)?(\d{2}):(\d{2})[,.](\d{3})$/.exec(text.trim());if(!match||Number(match[2])>59||Number(match[3])>59)throw Error('Use SRT timestamps such as 00:00:01,500.');return Number(match[1]||0)*3600+Number(match[2])*60+Number(match[3])+Number(match[4])/1000;}
export function parseSRT(input,duration){
 if(typeof input!=='string'||input.length>65536)throw Error('Choose an SRT file smaller than 64 KB.');
 const blocks=input.replace(/^\uFEFF/,'').replaceAll('\r\n','\n').trim().split(/\n\s*\n/);
 const cues=blocks.map(block=>{const lines=block.split('\n');if(/^\d+$/.test(lines[0]))lines.shift();const timing=lines.shift()?.split('-->');if(timing?.length!==2)throw Error('Each subtitle needs a start time, end time and text.');return {start:timestamp(timing[0]),end:timestamp(timing[1]),text:lines.join('\n')};});
 return validateCues(cues,duration);
}
export function formatSRT(cues){const stamp=t=>{const ms=Math.round(t*1000),h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')},${String(ms%1000).padStart(3,'0')}`;};return validateCues(cues).map((c,i)=>`${i+1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}`).join('\n\n')+'\n';}
export function documentCues(doc){return doc.elements.filter(e=>e.caption).map(e=>({start:e.timing.start,end:e.timing.end,text:e.text}));}
export function replaceCaptions(doc,input,idFactory=()=>crypto.randomUUID(),measure=approximateMeasure){
 if(!doc.video)throw Error('Create a video project before adding captions.');
 if(doc.elements.some(e=>e.caption&&(e.locked||e.hidden||e.groupId)))throw Error('Unlock, show and ungroup existing captions before replacing them.');
 const cues=validateCues(input,doc.video.duration),before=doc.elements.filter(e=>!e.caption),w=doc.canvas.width,h=doc.canvas.height;
 const elements=cues.map(c=>{
  const fitting=fitText(c.text,{width:w*.84,height:h*.16},{font:'Arial',weight:'bold',max:Math.min(64,w*.045),min:12,lineHeight:1.15,measure});
  if(fitting.overflow)throw Error('A caption does not fit. Shorten it or split it into two captions.');
  return {...makeElement('text',idFactory()),caption:true,x:w*.08,y:h*.78,width:w*.84,height:h*.16,text:c.text,fontFamily:'Arial',fontSize:fitting.fontSize,fontWeight:'bold',align:'center',fill:'#ffffff',textStyle:{...effectStyle('outline'),outlineColor:'#000000',outlineWidth:Math.max(1,fitting.fontSize*.05)},timing:{start:c.start,end:c.end}};
 });
 if(before.length+elements.length>100)throw Error('Captions would exceed the 100-layer page limit. Remove unused layers or shorten the subtitle list.');
 const document=validateDocument({...doc,schemaVersion:Math.max(2,doc.schemaVersion),elements:[...before,...elements]});return {document,ids:elements.map(e=>e.id)};
}
