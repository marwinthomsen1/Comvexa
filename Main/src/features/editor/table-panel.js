"use client";
import {useState} from 'react';
import {DEFAULT_TABLE,TABLE_LIMITS} from '@/lib/editor/table-data';
import {selectedTable} from '@/lib/editor/tables';
import './data-tools.css';
export default function TablePanel({doc,selectedIds,onInsert}){const anchor=selectedTable(doc,selectedIds);return <TableForm key={anchor?.id||'new'} anchor={anchor} onInsert={onInsert}/>;}
function TableForm({anchor,onInsert}){
 const [data,setData]=useState(anchor?.tableData||DEFAULT_TABLE),[error,setError]=useState('');
 const change=patch=>{setData(old=>({...old,...patch}));setError('');};
 function cell(row,col,value){change({cells:data.cells.map((r,i)=>i===row?r.map((v,j)=>j===col?value:v):r)});}
 async function submit(replace){try{setError('');await onInsert(data,replace?anchor.id:null);}catch(e){setError(e.message);}}
 return <section className="data-tool"><p className="editor-small">Make a price list, schedule or comparison. Each cell stays editable.</p>
  <label className="editor-check"><input type="checkbox" checked={data.header} onChange={e=>change({header:e.target.checked})}/>Use first row as headings</label>
  <div className="data-tool-actions"><button disabled={data.cells[0].length>=TABLE_LIMITS.columns} onClick={()=>change({cells:data.cells.map(row=>[...row,''])})}>+ Column</button><button disabled={data.cells[0].length<=1} onClick={()=>change({cells:data.cells.map(row=>row.slice(0,-1))})}>− Last column</button></div>
  <div className="data-tool-rows">{data.cells.map((row,i)=><fieldset key={i} className="data-tool-card"><legend>{data.header&&i===0?'Headings':`Row ${i+1}`}</legend><div className="data-tool-cells">{row.map((value,j)=><label className="editor-field" key={j}>{data.header&&i>0?data.cells[0][j]||`Column ${j+1}`:`Column ${j+1}`}<input aria-label={`Table row ${i+1} column ${j+1}`} maxLength={200} value={value} onChange={e=>cell(i,j,e.target.value)}/></label>)}</div><button className="data-tool-remove" disabled={data.cells.length<=2} onClick={()=>change({cells:data.cells.filter((_,r)=>r!==i)})}>Remove row {i+1}</button></fieldset>)}</div>
  <button disabled={data.cells.length>=TABLE_LIMITS.rows} onClick={()=>change({cells:[...data.cells,data.cells[0].map(()=> '')]})}>+ Add row</button>
  {error&&<p role="alert">{error}</p>}
  {anchor&&<button className="button panel-wide" onClick={()=>submit(true)}>Update selected table</button>}
  <button className={anchor?'button secondary panel-wide':'button panel-wide'} onClick={()=>submit(false)}>{anchor?'Add a new table':'Add table to page'}</button>
  <details><summary>Table colors</summary><div className="data-tool-cells"><label className="editor-field">Heading color<input type="color" value={data.color} onChange={e=>change({color:e.target.value})}/></label><label className="editor-field">Text color<input type="color" value={data.ink} onChange={e=>change({ink:e.target.value})}/></label></div></details>
  <p className="editor-small">Up to 8 rows and 4 columns. Select the table group to edit its data. Updating rebuilds the table and replaces manual cell styling; Undo restores it.</p>
 </section>;
}
