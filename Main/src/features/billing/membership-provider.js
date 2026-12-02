"use client";
import {createContext,useContext,useEffect,useState,useCallback} from 'react';
import Link from 'next/link';
import {effectivePlan,featureAllowed,PAID_FEATURES,PLANS} from '@/lib/billing/plans';
import './packages.css';
const Context=createContext(null);
export function MembershipProvider({children}){
 const [membership,setMembership]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[now,setNow]=useState(Date.now());
 const refresh=useCallback(async()=>{try{const response=await fetch('/api/membership',{cache:'no-store',signal:AbortSignal.timeout(12000)});const result=await response.json();if(!response.ok)throw Error(result.error||'Could not load your package.');setMembership(result.membership);setError('');setNow(Date.now());return result.membership;}catch(e){setMembership(null);setError(e.message);return null;}finally{setLoading(false);}},[]);
 useEffect(()=>{refresh();const focus=()=>refresh(),timer=setInterval(()=>setNow(Date.now()),30000);window.addEventListener('focus',focus);return()=>{clearInterval(timer);window.removeEventListener('focus',focus);};},[refresh]);
 return <Context.Provider value={{membership,loading,error,refresh,plan:effectivePlan(membership,now),allows:feature=>featureAllowed(membership,feature,now)}}>{children}</Context.Provider>;
}
export const useMembership=()=>useContext(Context)||{membership:null,plan:'free',loading:false,error:'Package information is unavailable.',refresh:async()=>null,allows:()=>false};
export function FeatureGate({feature,children}){const membership=useMembership(),allowed=membership.allows(feature),required=PAID_FEATURES[feature];return <><div hidden={membership.loading||!allowed}>{children}</div>{membership.loading?<p role="status" className="editor-small">Checking your package…</p>:!allowed?<section className="package-gate"><span className="package-kicker">A LITTLE MORE POSSIBILITY</span><h3>{PLANS.find(p=>p.id===required)?.name||'Upgraded'} feature</h3><p>{membership.error||'Choose a package to use this tool. Your saved artwork stays available.'}</p><Link href="/dashboard/billing" className="button">View my package ↗</Link>{membership.error&&<button type="button" onClick={membership.refresh}>Retry package check</button>}</section>:null}</>;}
