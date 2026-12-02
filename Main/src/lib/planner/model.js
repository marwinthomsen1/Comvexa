export const PLANNER_KEY='comvexa-content-planner-v1';
export const CHANNELS=['Instagram','Facebook','TikTok','YouTube','LinkedIn','Pinterest','Email','Other'];
export const STATUSES=['Draft','Ready','Published'];
export function dateKey(date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
export function validDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T12:00:00');return Number.isFinite(d.valueOf())&&dateKey(d)===value&&Number(value.slice(0,4))>=2000&&Number(value.slice(0,4))<=2100;}
function text(value,max,label){if(typeof value!=='string'||value.length>max)throw Error(`${label} must be at most ${max} characters.`);return value;}
export function validatePost(value){
 if(!value||typeof value!=='object')throw Error('Invalid planner entry.');
 const id=text(value.id,80,'Entry ID');if(!/^[a-zA-Z0-9-]+$/.test(id))throw Error('Invalid entry ID.');
 const title=text(value.title,120,'Title').trim();if(!title)throw Error('Add a title.');
 if(!validDate(value.date))throw Error('Choose a valid date between 2000 and 2100.');
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value.time))throw Error('Choose a valid time.');
 if(!CHANNELS.includes(value.channel)||!STATUSES.includes(value.status))throw Error('Choose a valid channel and status.');
 const designId=text(value.designId||'',80,'Design ID');if(designId&&!/^[a-zA-Z0-9-]+$/.test(designId))throw Error('Invalid design link.');
 return {id,title,date:value.date,time:value.time,channel:value.channel,status:value.status,caption:text(value.caption||'',2200,'Caption'),designId};
}
export function validatePlanner(value){if(!Array.isArray(value)||value.length>500)throw Error('The planner supports up to 500 entries.');const entries=value.map(validatePost);if(new Set(entries.map(p=>p.id)).size!==entries.length)throw Error('Duplicate planner entry.');return entries;}
export function readPlanner(storage){const raw=storage.getItem(PLANNER_KEY);return raw?validatePlanner(JSON.parse(raw)):[];}
export function savePost(storage,post,expected){const entries=readPlanner(storage),next=validatePost(post),old=entries.find(p=>p.id===next.id);if(expected!==undefined&&JSON.stringify(old)!==JSON.stringify(expected))throw Error('This entry changed in another tab. Reopen it before saving.');const result=validatePlanner([...entries.filter(p=>p.id!==next.id),next]);storage.setItem(PLANNER_KEY,JSON.stringify(result));return result;}
export function removePost(storage,id,expected){const entries=readPlanner(storage),old=entries.find(p=>p.id===id);if(JSON.stringify(old)!==JSON.stringify(expected))throw Error('This entry changed. Reopen it before removing.');const result=entries.filter(p=>p.id!==id);storage.setItem(PLANNER_KEY,JSON.stringify(result));return result;}
const escapeICS=value=>value.replaceAll('\\','\\\\').replaceAll('\r','').replaceAll('\n','\\n').replaceAll(';','\\;').replaceAll(',','\\,');
// RFC 5545 lines are folded at 75 UTF-8 octets, without splitting code points.
function fold(line){let result='',row='',bytes=0;for(const char of line){const size=new TextEncoder().encode(char).length;if(bytes+size>75){result+=row+'\r\n';row=' ';bytes=1;}row+=char;bytes+=size;}return result+row;}
export function calendarExport(posts,stamp=new Date()){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Comvexa//Content Planner Beta//EN','CALSCALE:GREGORIAN'];
 for(const p of validatePlanner(posts)){lines.push('BEGIN:VEVENT',`UID:${p.id}@comvexa.local`,`DTSTAMP:${stamp.toISOString().replaceAll('-','').replaceAll(':','').replace(/\.\d{3}/,'')}`,`DTSTART:${p.date.replaceAll('-','')}T${p.time.replace(':','')}00`,'DURATION:PT30M',`SUMMARY:${escapeICS(p.title)}`,`DESCRIPTION:${escapeICS(`${p.channel} · ${p.status}\n${p.caption}\nPlanned in Comvexa. Publish manually.`)}`,'END:VEVENT');}
 return [...lines,'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
}
export function monthDays(year,month){const first=new Date(year,month,1,12),start=new Date(year,month,1-first.getDay(),12);return Array.from({length:42},(_,i)=>new Date(start.getFullYear(),start.getMonth(),start.getDate()+i,12));}
