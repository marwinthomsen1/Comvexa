import {validateChartSlice} from './chart-slices.js';
import {validateVideo,validateTiming} from "../video/document.js";
import {validateChart} from './chart-data.js';
import {validateTable} from './table-data.js';
import {qrURL} from './qr-data.js';
import {validateFlowSource} from './flow-source.js';
import {validateSheetSource} from './sheet-source.js';
import {validateTextLayout} from "../typography/layout.js";
import {validateDrawing,validateFill,validateAnimation,validateBlend} from "./creative-properties.js";
import {validatePagedDocument} from "./pages.js";
import {validatePhotoFrame} from "../creative/frames.js";
import { validatePhotoStyle } from "./photo-style.js";
import { FONT_NAMES } from "../typography/fonts.js";
import { validateTextStyle } from "../typography/style.js";
import { getGraphic } from "../elements/catalog.js";
import { createBlankDocument } from "../design-document/schema.js";
export const PRESETS = {
  square: [1080, 1080, "Instagram Square"],
  portrait: [1080, 1350, "Instagram Portrait"],
  story: [1080, 1920, "Instagram Story"],
  facebook: [1200, 630, "Facebook Post"],
  a4: [2480, 3508, "A4 Portrait · 300 ppi"],
  a4landscape: [3508, 2480, "A4 Landscape · 300 ppi"],
  letter: [2550, 3300, "US Letter · 300 ppi"],
};
export const FONTS = FONT_NAMES;
export const MAX_BYTES = 20 * 1024 * 1024;
const color = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
const number = (v, min, max) =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
function requireValue(ok, message) {
  if (!ok) throw new Error(message);
}
export function newDesign(
  name = "Untitled design",
  width = 1080,
  height = 1080,
) {
  return { ...createBlankDocument(width, height), name, assets: {} };
}
export function validateDocument(value) {
  if(value && Object.hasOwn(value,"pages")) return validatePagedDocument(value);
  requireValue(
    value && [1, 2].includes(value.schemaVersion),
    "Unsupported design version.",
  );
  const { canvas } = value;
  createBlankDocument(canvas?.width, canvas?.height);
  requireValue(color(canvas.background), "Invalid background color.");
  requireValue(
    typeof value.name === "string" &&
      value.name.trim().length > 0 &&
      value.name.length <= 80,
    "Design name must be 1–80 characters.",
  );
  requireValue(
    Array.isArray(value.elements) && value.elements.length <= 100,
    "A design supports up to 100 elements.",
  );
  requireValue(
    value.assets &&
      typeof value.assets === "object" &&
      !Array.isArray(value.assets),
    "Invalid image assets.",
  );
  const assets = {};
  requireValue(
    Object.keys(value.assets).length <= 30,
    "Use at most 30 image assets.",
  );
  for (const [id, a] of Object.entries(value.assets)) {
    requireValue(
      /^[a-zA-Z0-9-]{1,80}$/.test(id) &&
        a &&
        typeof a.src === "string" &&
        /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(a.src) &&
        a.src.length <= 12 * 1024 * 1024,
      "Only embedded PNG, JPG and WebP images are supported.",
    );
    requireValue(
      number(a.width, 1, 4096) &&
        number(a.height, 1, 4096) &&
        Number.isInteger(a.width) &&
        Number.isInteger(a.height),
      "Image dimensions exceed limits.",
    );
    assets[id] = { src: a.src, width: a.width, height: a.height };
  }
  const ids = new Set();
  const elements = value.elements.map((e) => {
    requireValue(
      e &&
        typeof e.id === "string" &&
        /^[a-zA-Z0-9-]{1,80}$/.test(e.id) &&
        !ids.has(e.id),
      "Element identifiers must be unique.",
    );
    ids.add(e.id);
    requireValue(
      ["text", "image", "rect", "ellipse"].includes(e.type),
      "Unsupported element type.",
    );
    for (const k of ["x", "y"])
      requireValue(number(e[k], -8192, 8192), "Position out of bounds.");
    for (const k of ["width", "height"])
      requireValue(
        number(e[k], 1, 8192),
        "Element size must be 1–8192 pixels.",
      );
    requireValue(
      number(e.rotation, -360, 360) &&
        number(e.opacity, 0, 1) &&
        typeof e.locked === "boolean",
      "Invalid element transform.",
    );
    requireValue(
      e.binding === null ||
        (e.binding &&
          typeof e.binding.fieldId === "string" &&
          e.binding.fieldId.length <= 80 &&
          typeof e.binding.campaignId === "string" &&
          e.binding.campaignId.length <= 80),
      "Invalid binding reference.",
    );
    requireValue(
      typeof e.localOverride === "boolean",
      "Explicit override flag is required.",
    );
    if (e.binding?.transform !== undefined)
      requireValue(
        ["plain", "uppercase"].includes(e.binding.transform),
        "Invalid connected text formatting.",
      );
    const out = {
      id: e.id,
      type: e.type,
      x: e.x,
      y: e.y,
      width: e.width,
      height: e.height,
      rotation: e.rotation,
      opacity: e.opacity,
      locked: e.locked,
      binding: e.binding
        ? {
            fieldId: e.binding.fieldId,
            campaignId: e.binding.campaignId,
            ...(e.binding.transform ? { transform: e.binding.transform } : {}),
          }
        : null,
      localOverride: e.localOverride,
    };
    if (e.groupId !== undefined) {
      requireValue(
        value.schemaVersion === 2 &&
          typeof e.groupId === "string" &&
          /^[a-zA-Z0-9-]{1,80}$/.test(e.groupId),
        "Invalid group reference.",
      );
      out.groupId = e.groupId;
    }
    if (e.hidden !== undefined) {
      requireValue(
        value.schemaVersion === 2 && typeof e.hidden === "boolean",
        "Invalid layer visibility.",
      );
      out.hidden = e.hidden;
    }
    if (e.type === "text") {
      requireValue(
        typeof e.text === "string" &&
          e.text.length <= 5000 &&
          FONTS.includes(e.fontFamily) &&
          number(e.fontSize, 6, 600) &&
          ["normal", "bold"].includes(e.fontWeight) &&
          ["left", "center", "right"].includes(e.align) &&
          number(e.lineHeight, 0.5, 3) &&
          color(e.fill),
        "Invalid text style/content.",
      );
      Object.assign(out, {
        text: e.text,
        fontFamily: e.fontFamily,
        fontSize: e.fontSize,
        fontWeight: e.fontWeight,
        align: e.align,
        lineHeight: e.lineHeight,
        fill: e.fill,
      });
    } else if (e.type === "image") {
      const a = assets[e.assetId];
      requireValue(
        a &&
          e.crop &&
          number(e.crop.x, 0, 1) &&
          number(e.crop.y, 0, 1) &&
          number(e.crop.width, 0.01, 1) &&
          number(e.crop.height, 0.01, 1) &&
          e.crop.x + e.crop.width <= 1.00001 &&
          e.crop.y + e.crop.height <= 1.00001,
        "Invalid image or crop rectangle.",
      );
      Object.assign(out, {
        assetId: e.assetId,
        crop: {
          x: e.crop.x,
          y: e.crop.y,
          width: e.crop.width,
          height: e.crop.height,
        },
      });
    } else {
      requireValue(
        color(e.fill) &&
          color(e.stroke) &&
          number(e.strokeWidth, 0, 100) &&
          number(e.cornerRadius, 0, 1000),
        "Invalid shape style.",
      );
      Object.assign(out, {
        fill: e.fill,
        stroke: e.stroke,
        strokeWidth: e.strokeWidth,
        cornerRadius: e.cornerRadius,
      });
    }
    for(const ref of ['photoOriginalAssetId','photoCutoutAssetId'])if(e[ref]!==undefined&&e[ref]!==null){requireValue(e.type==='image'&&typeof e[ref]==='string'&&!!assets[e[ref]],'Preserved photo source is missing.');out[ref]=e[ref];}
    if(e.chartSlice!==undefined){requireValue(value.schemaVersion===2&&e.type==='rect'&&!e.drawing&&!e.graphicKind,'Chart slices require a v2 shape.');out.chartSlice=validateChartSlice(e.chartSlice);}
    if(e.chartData!==undefined){requireValue(value.schemaVersion===2&&e.type==='rect','Chart data requires a v2 rectangle.');out.chartData=validateChart(e.chartData);}
    if(e.tableData!==undefined){requireValue(value.schemaVersion===2&&e.type==='rect','Table data requires a v2 rectangle.');out.tableData=validateTable(e.tableData);}
    if(e.qrURL!==undefined){requireValue(value.schemaVersion===2&&e.type==='image','QR codes require a v2 image.');out.qrURL=qrURL(e.qrURL);}
    if(e.timing!==undefined&&e.timing!==null)out.timing=validateTiming(e.timing);
    if(e.caption!==undefined){requireValue(value.schemaVersion===2&&e.type==='text'&&e.caption===true&&out.timing,'Captions need timed v2 text.');out.caption=true;}
    if(e.textLayout!==undefined&&e.textLayout!==null){requireValue(e.type==='text'&&value.schemaVersion===2,'Text layout requires v2 text.');out.textLayout=validateTextLayout(e.textLayout);}
    if(e.drawing!==undefined){requireValue(value.schemaVersion===2&&e.type==='rect'&&!e.graphicKind,'Drawing requires a v2 stroke.');out.drawing=validateDrawing(e.drawing);}
    if(e.fillEffect!==undefined&&e.fillEffect!==null){requireValue(value.schemaVersion===2&&['rect','ellipse'].includes(e.type)&&!e.drawing,'Fill effects require a v2 shape.');out.fillEffect=validateFill(e.fillEffect);}
    if(e.blendMode!==undefined)out.blendMode=validateBlend(e.blendMode);
    if(e.animation!==undefined&&e.animation!==null)out.animation=validateAnimation(e.animation);
    if (e.photoFrame !== undefined && e.photoFrame !== null) {
      requireValue(value.schemaVersion === 2 && e.type === "image", "Frames require a v2 image.");
      out.photoFrame=validatePhotoFrame(e.photoFrame);
    }
    if (e.photoStyle !== undefined) {
      requireValue(value.schemaVersion === 2 && e.type === "image", "Photo adjustments require a v2 image element.");
      out.photoStyle = validatePhotoStyle(e.photoStyle);
    }
    if (e.textStyle !== undefined) {
      requireValue(value.schemaVersion === 2 && e.type === "text", "Advanced typography requires a v2 text element.");
      out.textStyle = validateTextStyle(e.textStyle);
    }
    if (e.graphicKind !== undefined) {
      requireValue(value.schemaVersion === 2 && e.type === "rect" && typeof e.graphicKind === "string" && !!getGraphic(e.graphicKind)?.path, "Unsupported graphic preset.");
      out.graphicKind = e.graphicKind;
    }
    return out;
  });
  const groups = new Map();
  elements.forEach((e, index) => {
    if (e.groupId) {
      const indexes = groups.get(e.groupId) || [];
      indexes.push(index);
      groups.set(e.groupId, indexes);
    }
  });
  for (const indexes of groups.values())
    requireValue(
      indexes.length >= 2 && indexes.at(-1) - indexes[0] + 1 === indexes.length,
      "Groups must contain at least two adjacent layers.",
    );
  requireValue(
    Object.values(assets).reduce((sum, a) => sum + a.width * a.height, 0) <=
      24 * 1024 * 1024,
    "Combined images exceed the 24 megapixel budget.",
  );
  let provenance;
  if (value.provenance !== undefined) {
    const p = value.provenance;
    requireValue(
      p &&
        ["templateId", "campaignId", "ratio"].every(
          (k) => typeof p[k] === "string" && /^[a-zA-Z0-9-]{1,80}$/.test(p[k]),
        ),
      "Invalid template provenance.",
    );
    provenance = {
      templateId: p.templateId,
      campaignId: p.campaignId,
      ratio: p.ratio,
    };
  }
  for (const groupId of groups.keys())
    requireValue(
      !ids.has(groupId),
      "Group identifiers must differ from element identifiers.",
    );
  const result = {
    schemaVersion: value.schemaVersion,
    name: value.name.trim(),
    canvas: {
      width: canvas.width,
      height: canvas.height,
      background: canvas.background,
      ...(canvas.fillEffect?{fillEffect:validateFill(canvas.fillEffect)}:{}),
      ...(canvas.transparent===true?{transparent:true}:{}),
      ...(canvas.transition?{transition:validateAnimation(canvas.transition,true)}:{}),
    },
    elements,
    assets: Object.fromEntries(
      Object.entries(assets).filter(([id]) =>
        elements.some((e) => e.assetId === id || e.photoOriginalAssetId===id || e.photoCutoutAssetId===id),
      ),
    ),
    bindings: [],
    ...(provenance ? { provenance } : {}),
    ...(value.flowSource!==undefined?{flowSource:validateFlowSource(value.flowSource)}:{}),
    ...(value.sheetSource!==undefined?{sheetSource:validateSheetSource(value.sheetSource)}:{}),
    ...(value.video?{video:validateVideo(value.video)}:{}),
  };
  if(result.video)requireValue(elements.every(e=>!e.caption||e.timing.end<=result.video.duration+.001),'A caption ends after the video. Adjust its timing before shortening the project.');
  requireValue(
    new TextEncoder().encode(JSON.stringify(result)).byteLength <= MAX_BYTES,
    "Design exceeds the 20 MB local/portable limit.",
  );
  return result;
}
export function makeElement(type, id) {
  const base = {
    id,
    type,
    x: 80,
    y: 80,
    width: 400,
    height: 240,
    rotation: 0,
    opacity: 1,
    locked: false,
    binding: null,
    localOverride: false,
  };
  if (type === "text")
    return {
      ...base,
      height: 180,
      text: "Your next big idea",
      fontFamily: "Arial",
      fontSize: 64,
      fontWeight: "bold",
      fill: "#272247",
      align: "left",
      lineHeight: 1.15,
    };
  return {
    ...base,
    fill: "#8955ed",
    stroke: "#3f2870",
    strokeWidth: 0,
    cornerRadius: 20,
  };
}
export function patchElement(doc, id, patch, {validate = true} = {}) {
  const next = {
    ...doc,
    ...(patch.textStyle || patch.photoStyle || patch.photoFrame || patch.drawing || patch.fillEffect || patch.animation || patch.textLayout ? {schemaVersion:2} : {}),
    elements: doc.elements.map((e) =>
      e.id === id
        ? {
            ...e,
            ...patch,
            ...(e.binding &&
            (Object.hasOwn(patch, "text") || Object.hasOwn(patch, "assetId"))
              ? { localOverride: true }
              : {}),
          }
        : e,
    ),
  };
  return validate ? validateDocument(next) : next;
}
export function addElement(doc, element) {
  return validateDocument({ ...doc, elements: [...doc.elements, element] });
}
export function reorder(doc, id, direction) {
  const elements = [...doc.elements],
    i = elements.findIndex((e) => e.id === id),
    j = Math.max(0, Math.min(elements.length - 1, i + direction));
  if (i < 0) return doc;
  [elements[i], elements[j]] = [elements[j], elements[i]];
  return validateDocument({ ...doc, elements });
}
export function history(doc) {
  return { past: [], present: doc, future: [] };
}
function boundHistory(past, current) {
  past = past.slice(-30);
  while (past.length) {
    const sources = new Set(
      [current, ...past].flatMap((d) =>
        Object.values(d.assets).map((a) => a.src),
      ),
    );
    if (
      [...sources].reduce((sum, src) => sum + src.length, 0) <=
      48 * 1024 * 1024
    )
      break;
    past.shift();
  }
  return past;
}
export function commit(state, doc, {validated = false} = {}) {
  if (!validated) doc = validateDocument(doc);
  if (JSON.stringify(state.present) === JSON.stringify(doc)) return state;
  return {
    past: boundHistory([...state.past, state.present], doc),
    present: doc,
    future: [],
  };
}
export function undo(state) {
  if (!state.past.length) return state;
  return {
    past: state.past.slice(0, -1),
    present: state.past.at(-1),
    future: [state.present, ...state.future],
  };
}
export function redo(state) {
  if (!state.future.length) return state;
  return {
    past: [...state.past, state.present].slice(-30),
    present: state.future[0],
    future: state.future.slice(1),
  };
}
export function exportSpec(doc, format = "png", quality = 0.92) {
  validateDocument(doc);
  requireValue(
    ["png", "jpeg"].includes(format) && [0.8, 0.92, 1].includes(quality),
    "Unsupported export settings.",
  );
  return {
    width: doc.canvas.width,
    height: doc.canvas.height,
    mimeType: `image/${format}`,
    quality,
    pixelRatio: 1,
  };
}
export function snapPosition(e, doc, tolerance = 8) {
  let x = e.x,
    y = e.y;
  const guides = [];
  if (e.rotation !== 0) return { x, y, guides };
  for (const [axis, size] of [
    ["x", "width"],
    ["y", "height"],
  ]) {
    const targets = [
      0,
      doc.canvas[size] / 2,
      doc.canvas[size],
      ...doc.elements
        .filter((n) => n.id !== e.id)
        .flatMap((n) => [n[axis], n[axis] + n[size] / 2, n[axis] + n[size]]),
    ];
    let best = tolerance;
    let result = e[axis],
      guide;
    for (const t of targets)
      for (const offset of [0, e[size] / 2, e[size]]) {
        const delta = t - (e[axis] + offset);
        if (Math.abs(delta) < best) {
          best = Math.abs(delta);
          result = e[axis] + delta;
          guide = t;
        }
      }
    if (axis === "x") x = result;
    else y = result;
    if (guide !== undefined) guides.push({ axis, position: guide });
  }
  return { x, y, guides };
}
