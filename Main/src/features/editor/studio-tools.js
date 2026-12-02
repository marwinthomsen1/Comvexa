import { getGraphic } from "@/lib/elements/catalog";
// UI state only: never persisted in a design document.
export const STUDIO_TOOLS = [
 {id:'Design',icon:'grid',hint:'Templates, backgrounds, styles, resize and speaker notes',tabs:['Templates','Backgrounds','Resize','Notes']},
 {id:'Text',icon:'type',hint:'Typography, text presets and flowing documents',tabs:['Text','Documents']},
 {id:'Sheets',icon:'grid',hint:'Spreadsheet cells, formulas and editable design tables',tabs:['Spreadsheet']},
 {id:'Photos',icon:'image',hint:'Photos and uploads; select a photo for crop, masks and adjustments',tabs:['Photos']},
 {id:'Elements',icon:'shapes',hint:'Shapes, stickers, frames, charts, tables, QR codes and drawing',tabs:['Elements','Charts','Tables','QR Codes','Drawing']},
 {id:'Creative Tools',icon:'spark',hint:'Brand Kits, photo backgrounds, styles and bulk design creation',tabs:['Creative Tools']},
 {id:'Uploads',icon:'upload',hint:'Upload and reuse video, music and images',tabs:['Uploads']},
 {id:'Video',icon:'video',hint:'Create and edit short-form video and captions',tabs:['Video','Captions']},
 {id:'Audio',icon:'audio',hint:'Music, voice tracks and clip sound',tabs:['Audio']},
 {id:'Arrange',icon:'layers',hint:'Layers, precision guides and layout',tabs:['Layers','Precision']},
 {id:'Animate',icon:'spark',hint:'Element motion and page entrances',tabs:['Animate']},
];
export const toolGroup=tab=>STUDIO_TOOLS.find(t=>t.tabs.includes(tab));
export function selectionLabel(element) {
  if (!element) return "Your canvas";
  if(element.drawing)return element.drawing.brush==='line'?'Drawn line':'Drawing stroke';
  if (element.graphicKind) return getGraphic(element.graphicKind)?.name || "Graphic";
  return element.type === "text"
    ? "Text"
    : element.type === "image"
      ? "Photo"
      : "Shape";
}
export function connectionLabel(element) {
  return !element?.binding
    ? "Independent"
    : element.localOverride
      ? "Custom value"
      : "Connected";
}
