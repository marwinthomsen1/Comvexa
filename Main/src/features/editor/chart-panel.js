"use client";
import {useRef,useState} from 'react';
import {DEFAULT_CHART, CHART_TYPES, CHART_ROW_LIMIT, validateChart} from '@/lib/editor/chart-data';
import {parseChartCSV, selectedChart} from '@/lib/editor/charts';
import './chart-panel.css';

export default function ChartPanel({doc, selectedIds, onInsert}) {
  const anchor=selectedChart(doc,selectedIds);
  // Remount when the selection changes; unsaved form edits stay separate from the artwork.
  return <ChartForm key={anchor?.id||'new'} anchor={anchor} onInsert={onInsert}/>;
}

function ChartForm({anchor,onInsert}) {
  const [settings,setSettings]=useState(()=>anchor?.chartData||DEFAULT_CHART);
  const [rows,setRows]=useState(()=>settings.rows.map((r,id)=>({...r,value:String(r.value),id})));
  const nextRow=useRef(rows.length);
  const [error,setError]=useState(''),[status,setStatus]=useState('');
  let data=null,problem='';
  try {
    if(rows.some(r=>!r.label.trim()||r.value.trim()===''))throw Error('Give each row a label and a number.');
    data=validateChart({...settings,rows:rows.map(r=>({label:r.label,value:Number(r.value)}))});
  } catch(e) { problem=e.message; }
  function change(key,value) {setSettings(old=>({...old,[key]:value}));setStatus('');setError('');}
  function editRow(id,key,value){setRows(old=>old.map(r=>r.id===id?{...r,[key]:value}:r));setStatus('');setError('');}
  function addRow(){if(rows.length>=CHART_ROW_LIMIT)return;const id=nextRow.current++;setRows(old=>[...old,{id,label:`Item ${old.length+1}`,value:'0'}]);setStatus('');setError('');}
  async function submit(replace) {
    setError('');setStatus('');
    try {
      if(!data) throw Error(problem);
      const success=await onInsert(data,replace?anchor.id:null);
      if(success) setStatus(replace?'Chart data updated.':'Chart added. Select its group to edit the data again.');
    } catch(e) {setError(e.message);}
  }
  async function upload(file) {
    if(!file)return;
    try {
      if(file.size>65536) throw Error('Choose a CSV file smaller than 64 KB.');
      const imported=parseChartCSV(await file.text());setRows(imported.map(r=>({...r,id:nextRow.current++,value:String(r.value)})));setError('');setStatus('Table imported. You can edit any cell in the table.');
    } catch(e) {setError(e.message);}
  }
  return <section className="chart-panel">
    <p className="editor-small">Choose a chart, then type your labels and numbers below.</p>
    <div className="chart-types" role="group" aria-label="Chart type">{CHART_TYPES.map(type=><button key={type} aria-pressed={settings.type===type} onClick={()=>change('type',type)}><svg viewBox="0 0 64 40" aria-hidden="true">{['pie','donut'].includes(type)?<><circle cx="32" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth={type==='donut'?9:16}/><path d="M32 4V20L46 28" fill="none" stroke="var(--surface)" strokeWidth="3"/></>:type==='line'?<path d="M6 31L23 15L40 24L58 7" fill="none" stroke="currentColor" strokeWidth="3"/>:type==='bar'?<><rect x="6" y="5" width="30" height="7"/><rect x="6" y="17" width="49" height="7"/><rect x="6" y="29" width="39" height="7"/></>:<><rect x="8" y="18" width="10" height="18"/><rect x="27" y="5" width="10" height="31"/><rect x="46" y="12" width="10" height="24"/></>}</svg><span>{type==='bar'?'Bar':type==='column'?'Column':type==='pie'?'Pie':type==='donut'?'Donut':'Line'}</span></button>)}</div>
    <label className="editor-field">Chart title<input maxLength={80} value={settings.title} onChange={e=>change('title',e.target.value)}/></label>
    <div className="chart-table-wrap"><table className="chart-table"><caption>Your data</caption><colgroup><col/><col className="chart-value-column"/><col className="chart-remove-column"/></colgroup><thead><tr><th scope="col">Label</th><th scope="col">Value</th><th scope="col"><span className="chart-sr-only">Remove row</span></th></tr></thead><tbody>{rows.map((r,i)=><tr key={r.id}><td><input aria-label={`Row ${i+1} label`} maxLength={32} value={r.label} onChange={e=>editRow(r.id,'label',e.target.value)}/></td><td><input aria-label={`Row ${i+1} value`} type="number" step="any" min={-1e12} max={1e12} value={r.value} onChange={e=>editRow(r.id,'value',e.target.value)}/></td><td><button type="button" aria-label={`Remove row ${i+1}`} disabled={rows.length<=2} title={rows.length<=2?'Keep at least two rows':'Remove row'} onClick={()=>{setRows(old=>old.filter(row=>row.id!==r.id));setStatus('');setError('');}}>×</button></td></tr>)}</tbody></table></div>
    <div className="chart-row-actions"><button type="button" disabled={rows.length>=CHART_ROW_LIMIT} onClick={addRow}>+ Add row</button><span>{rows.length} / {CHART_ROW_LIMIT} rows</span></div>
    {(error||problem)&&<p className="editor-small" role="alert">{error||problem}</p>}
    {status&&<p className="editor-small" role="status">{status}</p>}
    {anchor&&<><button className="button panel-wide" disabled={!data} onClick={()=>submit(true)}>Update selected chart</button><p className="editor-small">Updating rebuilds this chart from the table, replacing manual changes to its labels and shapes. Undo restores the previous version.</p></>}
    <button className={anchor?'button secondary panel-wide':'button panel-wide'} disabled={!data} onClick={()=>submit(false)}>{anchor?'Add as a new chart':'Add chart to page'}</button>
    <details className="chart-options"><summary>Colors & units</summary><div className="chart-colors"><label className="editor-field">Chart color<input type="color" value={settings.color} onChange={e=>change('color',e.target.value)}/></label><label className="editor-field">Text & axes<input type="color" value={settings.ink} onChange={e=>change('ink',e.target.value)}/></label></div><label className="editor-field">Unit after values<input maxLength={12} placeholder="e.g. % or kg" value={settings.suffix} onChange={e=>change('suffix',e.target.value)}/></label></details>
    <details className="chart-options"><summary>Import from a spreadsheet</summary><p className="editor-small">Optional: upload a CSV with a heading row and two columns (label and value). The file fills in the table above.</p><label className="chart-upload">Choose a CSV file<input type="file" accept=".csv,text/csv" onChange={e=>{upload(e.target.files?.[0]);e.target.value='';}}/></label></details>
    <p className="editor-small">Select a chart group to edit its data again. Ungroup it to style individual labels and shapes.</p>
  </section>;
}
