'use client';
import {useEffect} from 'react';
export default function Activity({kind}){
 useEffect(()=>{const send=()=>{if(document.visibilityState==='visible')fetch('/api/activity',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind}),keepalive:true}).catch(()=>{});};send();if(kind!=='active')return;const timer=setInterval(send,60000);return()=>clearInterval(timer);},[kind]);
 return null;
}
