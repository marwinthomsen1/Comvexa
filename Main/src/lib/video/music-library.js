import {VIDEO_LIMITS} from './document.js';
export function validateMusicTrack(track){
 if(!track||!/^fma-\d+$/.test(track.id)||track.src!==`/audio/music/${track.id}.m4a`||track.license!=='CC0-1.0'||!Number.isInteger(track.bytes)||track.bytes<1||track.bytes>VIDEO_LIMITS.fileBytes||!/^[a-f0-9]{64}$/.test(track.sha256)||typeof track.title!=='string'||!track.title||track.title.length>120||typeof track.artist!=='string'||track.artist.length>80)throw Error('This song is not a valid library entry.');
 return track;
}
export async function musicFile(input,signal){
 const track=validateMusicTrack(input),controller=new AbortController(),abort=()=>controller.abort();
 if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
 signal?.addEventListener('abort',abort,{once:true});const timeout=setTimeout(abort,60000);
 try{
  const response=await fetch(track.src,{signal:controller.signal});if(!response.ok)throw Error('Song download failed. Please try again.');
  const declared=Number(response.headers.get('content-length'));if(declared&&declared!==track.bytes)throw Error('Song file size does not match its library record.');
  const reader=response.body?.getReader();if(!reader)throw Error('Song download is unavailable in this browser.');const chunks=[];let size=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>track.bytes)throw Error('Song download exceeded its expected size.');chunks.push(value);}}finally{await reader.cancel();reader.releaseLock();}
  if(size!==track.bytes)throw Error('Song download was incomplete. Please try again.');
  const blob=new Blob(chunks,{type:'audio/mp4'}),digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()),hash=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
  if(hash!==track.sha256)throw Error('Song file verification failed. Please try again.');
  return new File([blob],`${track.title} — ${track.artist}.m4a`,{type:'audio/mp4'});
 }catch(e){if(controller.signal.aborted&&!signal?.aborted)throw Error('Song download timed out. Please try again.',{cause:e});throw e;}finally{clearTimeout(timeout);signal?.removeEventListener('abort',abort);}
}
