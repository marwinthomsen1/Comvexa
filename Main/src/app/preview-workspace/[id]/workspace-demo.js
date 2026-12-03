'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Image as ImageIcon, Type, Shapes, LayoutTemplate, Sparkles, Plus } from 'lucide-react';
import DesignCanvas from '@/features/editor/design-canvas';
import { newDesign, makeElement } from '@/lib/editor/document';
import '@/features/editor/editor.css';
import './workspace-demo.css';

function sample() {
 const doc = newDesign('Your next big idea', 1080, 1080);
 doc.canvas.background = '#f9f1e7';
 doc.elements = [
  {...makeElement('rect','backdrop'),x:575,y:125,width:385,height:820,fill:'#bdf08c',cornerRadius:22},
  {...makeElement('ellipse','circle'),x:640,y:460,width:240,height:240,fill:'#fd8c8a'},
  {...makeElement('text','kicker'),x:90,y:100,width:650,height:50,text:'THE CREATIVE EDIT / 001',fontSize:26,fill:'#403353',lineHeight:1.2},
  {...makeElement('text','heading'),x:90,y:230,width:720,height:380,text:'Make\nsomething\nbeautiful.',fontSize:102,fill:'#17113a',lineHeight:1.05},
  {...makeElement('text','body'),x:95,y:780,width:600,height:90,text:'Your idea starts here.',fontSize:34,fontWeight:'normal',fill:'#594e68',lineHeight:1.2},
 ];
 return doc;
}
const panels = [ ['Templates',LayoutTemplate], ['Text',Type], ['Photos',ImageIcon], ['Elements',Shapes] ];
export default function WorkspaceDemo() {
 const [doc,setDoc]=useState(sample), [selected,setSelected]=useState([]), [editId,setEditId]=useState(null), [panel,setPanel]=useState('Text');
 const patch=(id,attrs)=>setDoc(d=>({...d,elements:d.elements.map(e=>e.id===id?{...e,...attrs}:e)}));
 const addText=()=>{const id=crypto.randomUUID();setDoc(d=>({...d,elements:[...d.elements,{...makeElement('text',id),text:'Add a heading',x:160,y:610,width:520,height:90,fontSize:64,fill:'#7a32ee'}]}));setSelected([id]);};
 return <main className="demo-shell">
  <header className="demo-header"><Link className="demo-brand" href="/">Comvexa <small>BETA</small></Link><span className="demo-title">Your next big idea</span><span className="demo-badge">Sample workspace · temporary preview</span><Link className="demo-price-link" href="/pricing">View plans ↗</Link></header>
  <div className="demo-layout"><nav aria-label="Creative tools">{panels.map(([name,Icon])=><button key={name} type="button" className={panel===name?'active':''} onClick={()=>setPanel(name)}><Icon size={21}/><span>{name}</span></button>)}</nav>
   <aside className="demo-panel"><span className="demo-eyebrow">YOUR CREATIVE TOOLKIT</span><h1>{panel}</h1><div className="demo-card"><Sparkles size={23}/><strong>Make it yours.</strong><p>Start with a design, then add your own creative touch.</p></div><button className="demo-add" type="button" onClick={addText}><Plus size={19}/> Add a heading</button><p>Double-click text to edit it. Drag elements to arrange your design.</p><div className="demo-swatches"><span/><span/><span/><span/></div></aside>
   <section className="demo-main" aria-label="Design canvas"><div className="demo-toolbar"><strong>Design editor</strong><span>Drag to move · Double-click to edit</span><button type="button" onClick={()=>setDoc(sample())}>Reset sample</button></div><div className="demo-canvas-wrap"><DesignCanvas doc={doc} zoom={0.51} selectedIds={selected} select={(id)=>setSelected([id])} selectIds={setSelected} patch={patch} patchMany={items=>setDoc(d=>({...d,elements:d.elements.map(e=>{const item=items.find(i=>i.id===e.id);return item?{...e,...item.patch}:e;})}))} setEditId={setEditId} editId={editId} multiSelect={false} snapping={true} preview={false} aspectLocked={false}/></div><div className="demo-foot">Sample design · Changes stay in this browser session</div></section>
  </div>
 </main>;
}
