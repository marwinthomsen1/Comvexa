"use client";
import {useEffect,useRef,useState} from "react";
import PhotoBackgroundPanel from "@/features/premium/photo-background-panel";
import {FeatureGate} from '@/features/billing/membership-provider';
import PowerPointDownload from "@/features/formats/powerpoint-download";
import VideoDownload from "@/features/video/video-download";
import PhotoControls from "./photo-controls";
import FillControls from './fill-controls';
import {ElementMotion} from './animation-tools';
import {BLEND_MODES,BRUSHES} from '@/lib/editor/creative-properties';
import TypographyControls from "./typography-controls";
import {coverCrop} from "@/lib/templates/fitting";
import { PRESETS, reorder } from "@/lib/editor/document";
import { ToolButton } from "@/components/ui/studio-icon";
import { selectionLabel } from "./studio-tools";
function Field({ label, value, onChange, min, max, step = 1 }) {
  return (
    <label className="editor-field">
      {label}
      <input
        type="number"
        value={Math.round(value * 100) / 100}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          if (e.target.value !== "" && e.target.validity.valid)
            onChange(Number(e.target.value));
        }}
      />
    </label>
  );
}
export function CanvasSettings({ doc, apply, dimensions, setDimensions, expanded = false }) {
  return (
    <>
      <label className="editor-field">
        Background color
        <input
          type="color"
          value={doc.canvas.background}
          onChange={(e) =>
            apply({
              ...doc,
              canvas: { ...doc.canvas, background: e.target.value },
            })
          }
        />
      </label>
      <FillControls value={doc.canvas.fillEffect} onChange={fillEffect=>apply({...doc,canvas:{...doc.canvas,fillEffect,transparent:false}})}/>
      <details className="studio-details" open={expanded}><summary>Canvas size · {doc.canvas.width} × {doc.canvas.height}</summary>
      <p className="editor-small">
        Change the page size. Existing elements keep their positions and sizes.
      </p>
      <label className="editor-field">
        Canvas preset
        <select
          value=""
          onChange={(e) => {
            if (!e.target.value) return;
            const [width, height] = PRESETS[e.target.value];
            apply({ ...doc, canvas: { ...doc.canvas, width, height } });
            setDimensions({ width, height });
          }}
        >
          <option value="">Choose a preset…</option>
          {Object.entries(PRESETS).map(([key, [w, h, label]]) => (
            <option key={key} value={key}>
              {label} · {w} × {h}
            </option>
          ))}
        </select>
      </label>
      <div className="editor-fields">
        <Field
          label="Canvas width"
          value={dimensions.width}
          min={64}
          max={4096}
          onChange={(v) => setDimensions((d) => ({ ...d, width: v }))}
        />
        <Field
          label="Canvas height"
          value={dimensions.height}
          min={64}
          max={4096}
          onChange={(v) => setDimensions((d) => ({ ...d, height: v }))}
        />
      </div>
      <ToolButton
        icon="resize"
        onClick={() =>
          apply({ ...doc, canvas: { ...doc.canvas, ...dimensions } })
        }
      >
        Apply dimensions
      </ToolButton>
      <p className="editor-small">
        64–4096 px per edge. A4 is a pixel preset, not a print-quality
        guarantee. No bleed or CMYK output.
      </p>

      </details>
    </>
  );
}
export function ExportPanel({
  doc,
  format,
  setFormat,
  quality,
  setQuality,
  exportScale,
  setExportScale,
  exporting,
  exportImage,
  projectFile,
  portable,
  upgradeBackup,
  exportAllPages,
  videoSnapshot,onVideoBusy,onVideoError,
}) {
  const width=Math.round(doc.canvas.width*exportScale),height=Math.round(doc.canvas.height*exportScale);
  const sizeAllowed=(scale)=>doc.canvas.width*scale<=8192&&doc.canvas.height*scale<=8192&&doc.canvas.width*doc.canvas.height*scale*scale<=32000000;
  return (
    <>
      <section className="export-panel">
      <div className="export-intro"><div className="panel-eyebrow">READY TO SHARE</div><h2>Download your design</h2><p>Choose the right file for your next idea.</p></div>
      <label className="editor-field">
        File type
        <select value={format} onChange={(e) => setFormat(e.target.value)}>
          <option value="png">PNG · lossless</option>
          <option value="jpeg">JPG · smaller image</option>
        </select>
      </label>
      <p className="export-hint">{format==='png'?'Crisp, lossless images with transparency.':'A smaller file for photos and sharing. Transparent areas appear white.'}</p>
      <label className="editor-field">Image size
        <select value={exportScale} onChange={e=>setExportScale(Number(e.target.value))}>
          <option value={0.5}>Small · 0.5×</option><option value={1}>Original · 1×</option><option value={2} disabled={!sizeAllowed(2)}>Large · 2×{!sizeAllowed(2)?' (too large)':''}</option>
        </select>
      </label>
      {format==='jpeg'&&
      <label className="editor-field">
        JPG quality
        <select
          value={quality}
          onChange={(e) => setQuality(Number(e.target.value))}
        >
          <option value={0.6}>Small file · 60%</option>
          <option value={0.8}>Standard · 80%</option>
          <option value={0.92}>High · 92%</option>
          <option value={1}>Maximum · 100%</option>
        </select>
      </label>}
      <div className="export-size">
        <span>OUTPUT SIZE · CURRENT PAGE</span><strong>{width.toLocaleString()} × {height.toLocaleString()} px</strong>
        <span>{format==='png'?'Lossless PNG':`JPG · ${Math.round(quality*100)}% quality`}</span>
      </div>
      {!sizeAllowed(exportScale)&&<p className="export-hint" role="alert">This size is too large for this page. Choose a smaller image size.</p>}
      <ToolButton
        icon="download"
        className="editor-primary panel-wide"
        disabled={exporting||!sizeAllowed(exportScale)}
        onClick={exportImage}
      >
        {exporting
          ? "Preparing artwork…"
          : `Download ${format === "png" ? "PNG" : "JPG"}`}
      </ToolButton>
      {doc.pages&&<div className="export-pages"><strong>More ways to download</strong><div className="smart-action-row"><button disabled={exporting||!sizeAllowed(exportScale)} onClick={()=>exportAllPages("zip")}>All {doc.pages.length} pages · ZIP</button><button disabled={exporting} onClick={()=>exportAllPages("pdf")}>All pages · PDF</button></div><p className="export-hint">ZIP uses your image settings. PDF uses original page size and JPG compression. Print presets use 300 ppi; other sizes use 96 ppi. RGB only, without bleed or CMYK.</p></div>}
      <VideoDownload doc={doc} snapshot={videoSnapshot} onBusy={onVideoBusy} onError={onVideoError}/>
      <FeatureGate feature="powerpoint"><PowerPointDownload snapshot={videoSnapshot} onBusy={onVideoBusy} onError={onVideoError}/></FeatureGate>
      <details className="studio-details">
        <summary>Editable project & backup</summary>
        <p className="editor-small">
          Keep an editable copy with its connected campaign information. Browser
          storage is not a backup.
        </p>
        <ToolButton icon="file" className="panel-wide" onClick={projectFile}>
          Download editable project
        </ToolButton>
        {upgradeBackup && (
          <ToolButton
            icon="file"
            className="panel-wide"
            onClick={upgradeBackup}
          >
            Download pre-upgrade backup
          </ToolButton>
        )}
        <ToolButton
          icon="upload"
          className="panel-wide"
          onClick={() => portable.current.click()}
        >
          Import project / media ZIP
        </ToolButton>
      </details>
      </section>
    </>
  );
}
export function PropertiesPanel({
  photoRequest,
  toolRequest,
  element,
  connectionPanel,
  doc,
  change,
  prop,
  aspect,
  setAspect,
  setEditId,
  setMobile,
  apply,
  setSelected,
  dimensions,
  setDimensions,
  replace,
  onCrop,
  onCompare,
  onPaste,
}) {
  const more = useRef(null),appearance=useRef(null);
  useEffect(()=>{if(!toolRequest)return;const section=toolRequest.section;if(section==='more'){if(more.current)more.current.open=true;more.current?.querySelector('input')?.focus();return;}if(section==='fill')appearance.current?.querySelector('input[type="color"]')?.focus();const selector=section==='border'?'[data-property-section="border"]':section==='fill-effects'?'[data-property-section="fill-effects"]':null;const target=selector?appearance.current?.querySelector(selector):null;if(target){target.open=true;target.scrollIntoView({block:"nearest"});target.querySelector('button,input')?.focus();}},[toolRequest]);
  const [photoBackground,setPhotoBackground]=useState(false),[backgroundError,setBackgroundError]=useState('');
  if (!element)
    return (
      <>
        <div className="panel-eyebrow">MAKE IT YOURS</div>
        <h2>Your canvas</h2>
        <p className="editor-small">Select something to edit, or change your canvas below.</p>
        <ToolButton icon="paste" className="panel-wide" onClick={onPaste}>
          Paste copied selection
        </ToolButton>
        <CanvasSettings
          doc={doc}
          apply={apply}
          dimensions={dimensions}
          setDimensions={setDimensions}
        />
      </>
    );
  return (
    <>
      <div className="panel-eyebrow">SELECTED ELEMENT</div>
      <h2>{selectionLabel(element)}</h2>
      {connectionPanel}
      {element.locked && (
        <p className="locked-message">
          This element is locked. Unlock it to edit.
        </p>
      )}
      <fieldset ref={appearance} disabled={element.locked}>
        {doc.video&&<details className="studio-details" open><summary>Video timing</summary><div className="video-clip-time"><label>Start (s)<input type="number" min="0" max={doc.video.duration-.05} step=".05" value={element.timing?.start||0} onChange={e=>change(element.id,{timing:{start:Number(e.target.value),end:element.timing?.end||doc.video.duration}})}/></label><label>End (s)<input type="number" min=".05" max={doc.video.duration} step=".05" value={element.timing?.end||doc.video.duration} onChange={e=>change(element.id,{timing:{start:element.timing?.start||0,end:Number(e.target.value)}})}/></label></div><button onClick={()=>change(element.id,{timing:null})}>Show for whole video</button></details>}
        <legend className="sr-only">Element appearance</legend>
        {element.type === "text" && (
          <>
            <TypographyControls toolRequest={toolRequest} key={element.id} element={element} onPatch={patch=>change(element.id,patch)} Field={Field}/>
            <details className="studio-details"><summary>Curved & vertical text</summary><p className="editor-small">Best for short headings. Curved text follows a single arc; resize its frame to adjust the path. Edit the original wording directly on canvas.</p><div className="motion-grid">{[['normal','Normal'],['arc','Curved'],['vertical','Vertical']].map(([mode,label])=><button key={mode} aria-pressed={(element.textLayout?.mode||'normal')===mode} onClick={()=>change(element.id,{textLayout:mode==='normal'?null:{mode,bend:45},...(mode==='vertical'?{fontSize:Math.max(6,Math.min(element.fontSize,element.height/Math.max(1,[...element.text].length)/element.lineHeight))}:{})})}>{label}</button>)}</div>{element.textLayout?.mode==='arc'&&<label className="photo-slider">Curve<output>{element.textLayout.bend}°</output><input type="range" min="-90" max="90" value={element.textLayout.bend} onChange={e=>change(element.id,{textLayout:{...element.textLayout,bend:Number(e.target.value)}})}/></label>}</details>
            <details className="studio-details"><summary>Edit text content</summary><textarea aria-label="Text content" value={element.text} maxLength={5000} onChange={e=>prop("text",e.target.value)}/><ToolButton icon="type" onClick={()=>{setEditId(element.id);setMobile("");}}>Edit on canvas</ToolButton></details>
          </>
        )}
        {!["image","text"].includes(element.type) && (
          <label className="editor-field">
            {element.type === "text" ? "Text color" : "Fill color"}
            <input
              type="color"
              value={element.fill}
              onChange={(e) => prop("fill", e.target.value)}
            />
          </label>
        )}
        {element.drawing&&<details className="studio-details" open><summary>Stroke appearance</summary><label className="editor-field">Brush<select value={element.drawing.brush} onChange={e=>prop('drawing',{...element.drawing,brush:e.target.value})}>{BRUSHES.map(b=><option key={b}>{b}</option>)}</select></label><label className="photo-slider">Stroke size<output>{Math.round(element.drawing.weight*element.width)} px</output><input type="range" min="1" max={Math.min(200,element.width*10)} value={Math.min(200,element.drawing.weight*element.width)} onChange={e=>prop('drawing',{...element.drawing,weight:Number(e.target.value)/element.width})}/></label></details>}
        {['rect','ellipse'].includes(element.type)&&!element.drawing&&<FillControls value={element.fillEffect} onChange={fillEffect=>prop('fillEffect',fillEffect)}/>}
        {element.type === "image" && <PhotoControls toolRequest={photoRequest} onBackground={()=>setPhotoBackground(v=>!v)} onCompare={onCompare} key={element.id} asset={doc.assets[element.assetId]} element={element} onPatch={patch=>change(element.id,patch)} onCrop={onCrop} onReplace={()=>replace.current.click()} onMore={()=>{more.current.open=!more.current.open;more.current.scrollIntoView({block:"nearest"});}}/>}
        {backgroundError&&<p role="alert">{backgroundError}</p>}
        {element.type==='image'&&photoBackground&&<FeatureGate feature="background"><PhotoBackgroundPanel key={element.id} doc={doc} element={element} onApply={(next,base)=>{if(doc!==base)return false;return apply(next);}} onError={setBackgroundError}/></FeatureGate>}
        {element.type==='image'&&!element.groupId&&<button className="subtle-button panel-wide" onClick={()=>{const background={...element,x:0,y:0,width:doc.canvas.width,height:doc.canvas.height,rotation:0,crop:coverCrop(doc.assets[element.assetId],doc.canvas.width,doc.canvas.height),photoFrame:null};apply({...doc,elements:[background,...doc.elements.filter(e=>e.id!==element.id)]});}}>Use photo as background</button>}
        {element.type !== "text" && <label className="photo-slider">Opacity<output>{Math.round(element.opacity*100)}%</output><input type="range" min={0} max={1} step={.01} value={element.opacity} onChange={e=>prop("opacity",Number(e.target.value))}/></label>}
        <details className="studio-details"><summary>Blending</summary><label className="editor-field">Blend mode<select value={element.blendMode||'source-over'} onChange={e=>prop('blendMode',e.target.value)}>{BLEND_MODES.map(mode=><option key={mode} value={mode}>{mode==='source-over'?'Normal':mode[0].toUpperCase()+mode.slice(1)}</option>)}</select></label></details>
        <ElementMotion element={element} onPatch={patch=>change(element.id,patch)}/>
        {["rect", "ellipse"].includes(element.type) && !element.drawing && (
          <details className="studio-details" data-property-section="border">
            <summary>{element.graphicKind ? "Border" : "Border & corners"}</summary>
            <label className="editor-field">
              Border color
              <input
                type="color"
                value={element.stroke}
                onChange={(e) => prop("stroke", e.target.value)}
              />
            </label>
            <Field
              label="Border width"
              value={element.strokeWidth}
              min={0}
              max={100}
              onChange={(v) => prop("strokeWidth", v)}
            />
            {element.type === "rect" && !element.graphicKind && (
              <Field
                label="Corner radius"
                value={element.cornerRadius}
                min={0}
                max={1000}
                onChange={(v) => prop("cornerRadius", v)}
              />
            )}
          </details>
        )}
        <details ref={more} className="studio-details">
          <summary>More · position & sizing</summary>
          <div className="editor-fields">
            {["x", "y", "width", "height", "rotation"].map((k) => (
              <Field
                key={k}
                label={k[0].toUpperCase() + k.slice(1)}
                value={element[k]}
                min={
                  k === "width" || k === "height"
                    ? 1
                    : k === "rotation"
                      ? -360
                      : -8192
                }
                max={k === "rotation" ? 360 : 8192}
                onChange={(v) => prop(k, v)}
              />
            ))}
          </div>
          <label className="editor-check">
            <input
              type="checkbox"
              checked={aspect}
              onChange={(e) => setAspect(e.target.checked)}
            />
            Lock aspect ratio
          </label>
          {element.type === "image" && <details className="studio-details"><summary>Exact crop values</summary><div className="editor-fields">{["x","y","width","height"].map(k=><Field key={k} label={`Crop ${k} %`} value={element.crop[k]*100} min={k==="width"||k==="height"?1:0} max={100} onChange={v=>prop("crop",{...element.crop,[k]:v/100})}/>)}</div></details>}
        </details>
      </fieldset>
      <details className="studio-details">
        <summary>Arrange element</summary>
        <div className="editor-row">
          <ToolButton
            icon="down"
            onClick={() => apply(reorder(doc, element.id, -1))}
          >
            Send backward
          </ToolButton>
          <ToolButton
            icon="up"
            onClick={() => apply(reorder(doc, element.id, 1))}
          >
            Bring forward
          </ToolButton>
        </div>
      </details>
      <button className="subtle-button" onClick={() => setSelected(null)}>
        Deselect · canvas settings
      </button>
    </>
  );
}
