"use client";
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {accountStorage} from '@/lib/cloud/account-scope';
import {WORKSPACE_KEY} from '@/lib/workspace-ui/preferences';

// Only observe decorative containers; never change canvas playback or editing.
export function MotionBudget(){
 const pathname=usePathname();
 useEffect(()=>{
  const root=document.documentElement;
  const preferences=()=>{try{const value=JSON.parse(accountStorage().getItem(WORKSPACE_KEY)||'{}');root.dataset.reduceMotion=String(value.reduceMotion===true);const theme=accountStorage().getItem('comvexa-theme');root.dataset.theme=theme==='light'||theme==='dark'?theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}catch{/* Keep the current appearance if storage is unavailable. */}};
  preferences();const media=matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change',preferences);
  for(const event of ['storage','comvexa-account-change','comvexa-account-selected'])window.addEventListener(event,preferences);
  const visibility=()=>root.classList.toggle('page-idle',document.hidden);
  visibility();document.addEventListener('visibilitychange',visibility);
  const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{for(const entry of entries)entry.target.dataset.motionVisible=String(entry.isIntersecting);},{rootMargin:'80px'});
  const nodes=document.querySelectorAll('.dashboard-hero, .library-hero, .curated-heading, .campaigns-hero, .sidebar-inspiration, .package-format-art');
  nodes.forEach(node=>observer?.observe(node));
  return()=>{media.removeEventListener('change',preferences);for(const event of ['storage','comvexa-account-change','comvexa-account-selected'])window.removeEventListener(event,preferences);observer?.disconnect();document.removeEventListener('visibilitychange',visibility);root.classList.remove('page-idle');nodes.forEach(node=>delete node.dataset.motionVisible);};
 },[pathname]);
 return null;
}
