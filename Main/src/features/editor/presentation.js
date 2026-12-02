"use client";
/* Generated slideshow frames are local blob images. */
/* eslint-disable @next/next/no-img-element */
import {useEffect,useRef,useState} from 'react';
import {pageSnapshots,pageDocument} from '@/lib/editor/pages';
import './presentation.css';
import {presentationDelay,nextPresentationIndex} from '@/lib/editor/presentation-playback';

export default function Presentation({doc,onClose}) {
  const pages=pageSnapshots(doc),[index,setIndex]=useState(Math.max(0,pages.findIndex(p=>p.id===doc.activePageId)));
  const [src,setSrc]=useState(''),[error,setError]=useState(''),[notes,setNotes]=useState(false),[blank,setBlank]=useState(false),[playing,setPlaying]=useState(false),[seconds,setSeconds]=useState(8),[loop,setLoop]=useState(false),[showIndex,setShowIndex]=useState(false);
  const dialog=useRef(null),close=useRef(onClose),exit=useRef(null);
  close.current=onClose;
  useEffect(()=>{
    const previous=document.activeElement,node=dialog.current;
    node.showModal();exit.current.focus();
    return()=>{node.close();if(previous?.isConnected)previous.focus();};
  },[]);
  useEffect(()=>{
    let active=true,url='';setSrc('');setError('');
    import('@/lib/editor/export').then(async({renderExport})=>{
      const blob=await renderExport(pageDocument(doc,pages[index]),'png',.92,1600);
      if(!active)return;
      url=URL.createObjectURL(blob);setSrc(url);
    }).catch(e=>{if(active)setError(e.message||'This slide could not be rendered.');});
    return()=>{active=false;if(url)URL.revokeObjectURL(url);};
  },[doc,index]);
  useEffect(()=>{if(!playing||!src||blank||notes)return;const timer=setTimeout(()=>{const next=nextPresentationIndex(index,pages.length,loop);if(next===null)setPlaying(false);else setIndex(next);},presentationDelay(seconds,pages[index].canvas.transition));return()=>clearTimeout(timer);},[playing,src,blank,notes,index,seconds,loop,doc]);
  useEffect(()=>{const pause=()=>{if(document.hidden)setPlaying(false);};document.addEventListener('visibilitychange',pause);return()=>document.removeEventListener('visibilitychange',pause);},[]);
  function move(step){setIndex(i=>Math.max(0,Math.min(pages.length-1,i+step)));setBlank(false);}
  function key(e){
    e.stopPropagation();
    if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||e.target.isContentEditable)return;
    if(e.target.tagName==='BUTTON'&&[' ','Enter'].includes(e.key))return;
    if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();move(1);}
    if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();move(-1);}
    if(e.key==='Home'){e.preventDefault();setIndex(0);}
    if(e.key==='End'){e.preventDefault();setIndex(pages.length-1);}
    if(e.key.toLowerCase()==='b')setBlank(v=>!v);
    if(e.key.toLowerCase()==='n')setNotes(v=>!v);
  }
  async function fullscreen(){
    try{if(document.fullscreenElement)await document.exitFullscreen();else if(dialog.current.requestFullscreen)await dialog.current.requestFullscreen();else setError('Fullscreen is unavailable in this browser. The slideshow still works in this window.');}catch{setError('Fullscreen is unavailable. Continue presenting in this window.');}
  }
  return <dialog ref={dialog} className="presentation" aria-label="Presentation slideshow" onKeyDown={key} onCancel={e=>{e.preventDefault();close.current();}}>
    <header><div><strong>{doc.name}</strong><span aria-live="polite">{index+1} / {pages.length} · {pages[index].name}</span></div><nav aria-label="Presentation controls"><button aria-pressed={playing} onClick={()=>{if(!playing&&index===pages.length-1)setIndex(0);setPlaying(v=>!v);}}>{playing?'Pause autoplay':'Autoplay'}</button><details className="presentation-options"><summary>Playback settings</summary><label>Seconds per slide<select value={seconds} onChange={e=>setSeconds(Number(e.target.value))}>{[3,5,8,10,15,30,60].map(value=><option key={value} value={value}>{value}s</option>)}</select></label><label><input type="checkbox" checked={loop} onChange={e=>setLoop(e.target.checked)}/>Loop presentation</label><small>Autoplay pauses while notes or the blank screen are open.</small></details><button aria-pressed={showIndex} onClick={()=>setShowIndex(v=>!v)}>Slide navigator</button><button onClick={()=>setBlank(v=>!v)} aria-pressed={blank}>Blank screen</button><button onClick={()=>setNotes(v=>!v)} aria-pressed={notes}>Speaker notes</button><button onClick={fullscreen}>Fullscreen</button><button ref={exit} onClick={onClose}>Exit presentation</button></nav></header>
    <div className="presentation-body">{showIndex&&<aside className="presentation-index" aria-label="Choose a slide">{pages.map((p,i)=><button key={p.id} aria-current={index===i?'page':undefined} onClick={()=>{setIndex(i);setBlank(false);}}><strong>{i+1}</strong><span>{p.name}</span></button>)}</aside>}<div className="presentation-slide" aria-label={blank?'Blank screen':`Slide ${index+1}: ${pages[index].name}`}>
      {!blank&&(src?<img key={index} className={`presentation-entrance ${pages[index].canvas.transition?'entrance-'+pages[index].canvas.transition.type:''}`} style={{'--slide-duration':`${pages[index].canvas.transition?.duration||.5}s`,'--slide-delay':`${pages[index].canvas.transition?.delay||0}s`}} src={src} alt={`Slide ${index+1}: ${pages[index].name}`} onError={()=>setError('The slide image could not be displayed.')}/>:<p role="status">{error?'Slide unavailable':'Preparing slide…'}</p>)}
    </div>{notes&&<aside aria-label="Speaker notes"><h2>Speaker notes</h2><p>{pages[index].notes||'No notes for this page.'}</p><small>Visible on this screen. Hide notes before sharing your entire screen.</small></aside>}</div>
    <footer><button disabled={index===0} onClick={()=>move(-1)}>← Previous</button><p>← → navigate · B blank · N notes · Esc exit</p><button disabled={index===pages.length-1} onClick={()=>move(1)}>Next →</button></footer>
    {error&&<p className="presentation-error" role="alert">{error}</p>}
  </dialog>;
}
