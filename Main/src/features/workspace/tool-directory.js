'use client';
import {useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {toolDestination} from '@/lib/workspace-ui/open-tool';
import {StudioIcon} from '@/components/ui/studio-icon';
import {findTools} from '@/lib/workspace-ui/tool-directory';
import './tool-directory.css';
export default function ToolDirectory(){const router=useRouter(),[busy,setBusy]=useState(''),[error,setError]=useState('');async function launch(e,t){if(!t.studioTool)return;e.preventDefault();if(busy)return;setBusy(t.id);setError('');try{router.push(await toolDestination(t));}catch(e){setError(e.message);setBusy('');}}const [query,setQuery]=useState(''),tools=findTools(query);return <section className="tool-hub"><header className="tool-hub-hero"><span className="eyebrow">YOUR CREATIVE TOOLKIT</span><h1>Find your <em>next good idea.</em></h1><p>One place for your creative tools. Choose what you want to make, then make it yours.</p><label><StudioIcon name="search"/><input type="search" aria-label="Find a creative tool" placeholder="Try video, spreadsheet, whiteboard, website…" value={query} onChange={e=>setQuery(e.target.value)}/></label></header>{error&&<p role="alert" className="form-error">{error}</p>}{busy&&<p role="status">Opening your workspace…</p>}<div className="tool-hub-grid">{tools.map(t=><Link href={t.href} key={t.id} onClick={e=>launch(e,t)} aria-busy={busy===t.id}><span className="tool-hub-icon"><StudioIcon name={t.icon} size={23}/></span><small>{t.group}</small><h2>{t.name}</h2><p>{t.description}</p><span className="tool-hub-open">Open tool <b aria-hidden="true">↗</b></span></Link>)}</div>{!tools.length&&<p role="status">No matching tools. Try a shorter search.</p>}</section>;}
