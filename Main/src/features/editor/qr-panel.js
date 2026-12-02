"use client";
/* QR previews are generated locally, not remote images. */
/* eslint-disable @next/next/no-img-element */
import {useState} from 'react';
import {qrURL} from '@/lib/editor/qr-data';
import './data-tools.css';
export default function QRPanel({doc,selectedIds,onInsert}){
 const selected=selectedIds.length===1?doc.elements.find(e=>e.id===selectedIds[0]&&e.qrURL):null;
 return <QRForm key={selected?.id||'new'} selected={selected} onInsert={onInsert} initialAsset={selected?doc.assets[selected.assetId]:null}/>;
}
function QRForm({selected,initialAsset,onInsert}){
 const [url,setURL]=useState(selected?.qrURL||''),[preview,setPreview]=useState(initialAsset?{url:selected.qrURL,asset:initialAsset}:null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function generate(){setBusy(true);setError('');try{const {qrAsset}=await import('@/lib/editor/qr');setPreview(qrAsset(url));}catch(e){setError(e.message);}finally{setBusy(false);}}
 async function insert(replace){setBusy(true);setError('');try{if(!preview||preview.url!==qrURL(url))throw Error('Preview this address before adding it.');await onInsert(preview,replace?selected.id:null);}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <section className="data-tool"><p className="editor-small">Let people scan a code to open your website, menu or booking link.</p><label className="editor-field">Website address<input type="url" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={1024} placeholder="https://example.com" value={url} onChange={e=>{setURL(e.target.value);setPreview(null);setError('');}}/></label><button disabled={busy||!url.trim()} onClick={generate}>{busy?'Preparing…':'Preview QR code'}</button>
 {preview&&<><div className="qr-tool-preview"><img src={preview.asset.src} alt="Generated QR code preview"/></div><p className="qr-tool-address">{preview.url}</p>{selected&&<button disabled={busy} className="button panel-wide" onClick={()=>insert(true)}>Replace selected QR code</button>}<button disabled={busy} className={selected?'button secondary panel-wide':'button panel-wide'} onClick={()=>insert(false)}>{selected?'Add a new QR code':'Add QR code to page'}</button></>}
 {error&&<p role="alert">{error}</p>}
 <p className="editor-small">Generated on your device. The address is fixed in the code; changing it means replacing the printed code. Keep its white border, square shape and strong contrast, and scan a test copy before printing.</p></section>;
}
