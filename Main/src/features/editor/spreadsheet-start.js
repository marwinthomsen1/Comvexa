"use client";
import {useState} from 'react';
import {DEFAULT_SHEET} from '@/lib/editor/sheet-source';
import {StudioIcon} from '@/components/ui/studio-icon';
import '@/features/video/media-tools.css';
import './spreadsheet-start.css';

const starters={
 blank:{...DEFAULT_SHEET,title:'Untitled sheet',cells:Array.from({length:5},()=>Array(4).fill(''))},
 sales:DEFAULT_SHEET,
 budget:{...DEFAULT_SHEET,title:'Budget worksheet',cells:[['Category','Planned','Spent','Remaining'],['Rent','1000','950','=B2-C2'],['Supplies','500','450','=B3-C3'],['Travel','300','350','=B4-C4'],['Total','=SUM(B2:B4)','=SUM(C2:C4)','=B5-C5']]},
};

export default function SpreadsheetStart({source,onOpen}){
 const [starter,setStarter]=useState('sales');
 return <section className="media-workbench spreadsheet-start">
  <div className="media-panel-hero">
   <span className="media-kicker"><StudioIcon name="grid" size={13}/>GIVE YOUR NUMBERS A LITTLE CLARITY</span>
   <div className="media-hero-visual" aria-hidden="true"><div className="sheet-start-art"><div className="sheet-start-art-top"><i/><i/><i/></div><div className="sheet-start-art-grid">{['','A','B','C','1','120','240','360','2','180','320','500','3','','','860'].map((cell,i)=><span key={i} className={i===15?'sheet-start-total':i<4||i%4===0?'sheet-start-index':''}>{cell}</span>)}</div><span className="sheet-start-formula">ƒx <b>SUM</b></span></div></div>
   <h3>Make it<br/><em>count.</em></h3>
   <p>Numbers, plans, and a little clarity. Turn your data into something worth sharing.</p>
  </div>
  {source?<><div className="media-section-label"><span>01</span> Pick up where you left off</div><div className="sheet-start-saved"><StudioIcon name="grid" size={17}/><div><strong>{source.title}</strong><small>{source.cells.length} rows · {source.cells[0].length} columns</small></div></div></>:<><div className="media-section-label"><span>01</span> Choose your starting point</div><div className="media-duration-pills sheet-start-presets" role="group" aria-label="Spreadsheet starting point">{[['blank','Blank'],['sales','Sales'],['budget','Budget']].map(([id,label])=><button key={id} aria-pressed={starter===id} onClick={()=>setStarter(id)}>{label}</button>)}</div><p className="sheet-start-hint">{starter==='blank'?'A fresh grid. Room for your next idea.':starter==='sales'?'Products, quantities, and totals that add up.':'Plan your spending. See what’s left.'}</p></>}
  <button className="media-start-action" onClick={()=>onOpen(source||structuredClone(starters[starter]))}><StudioIcon name="grid" size={16}/>{source?'Continue editing':'Open spreadsheet'}<span aria-hidden="true">↗</span></button>
 </section>;
}
