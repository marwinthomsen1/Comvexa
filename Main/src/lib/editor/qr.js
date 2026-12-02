import qrcode from 'qrcode-generator';
import {qrURL} from './qr-data.js';
import {makeElement,validateDocument} from './document.js';
import {allElements} from './pages.js';
// URL serialization produces ASCII (including percent-encoded paths), avoiding charset ambiguity.
export function qrMatrix(input){const url=qrURL(input),code=qrcode(0,'M');code.addData(url,'Byte');code.make();const size=code.getModuleCount();return {url,size,modules:Array.from({length:size},(_,r)=>Array.from({length:size},(_,c)=>code.isDark(r,c)))};}
export function qrPixels(input,scale=8){
 if(!Number.isInteger(scale)||scale<2||scale>12)throw Error('Invalid QR pixel scale.');
 const matrix=qrMatrix(input),size=(matrix.size+8)*scale,pixels=new Uint8ClampedArray(size*size*4);pixels.fill(255);
 for(let r=0;r<matrix.size;r++)for(let c=0;c<matrix.size;c++)if(matrix.modules[r][c])for(let y=0;y<scale;y++)for(let x=0;x<scale;x++){
  const i=(((r+4)*scale+y)*size+(c+4)*scale+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=0;
 }
 return {url:matrix.url,width:size,height:size,pixels};
}
export function qrAsset(input){const image=qrPixels(input),canvas=document.createElement('canvas');canvas.width=canvas.height=image.width;const context=canvas.getContext('2d');if(!context)throw Error('Image generation is unavailable in this browser.');context.putImageData(new ImageData(image.pixels,image.width,image.height),0,0);return {url:image.url,asset:{src:canvas.toDataURL('image/png'),width:image.width,height:image.height}};}
export function insertQR(doc,input,asset,idFactory=()=>crypto.randomUUID(),replaceId=null){
 const url=qrURL(input),existing=replaceId?doc.elements.find(e=>e.id===replaceId&&e.qrURL):null;
 if(replaceId&&(!existing||existing.locked||existing.hidden||existing.groupId))throw Error('Select one unlocked, ungrouped QR code to replace.');
 const assetId=idFactory(),side=existing?Math.min(existing.width,existing.height):Math.min(320,doc.canvas.width*.45,doc.canvas.height*.45);
 const element={...makeElement('image',existing?.id||idFactory()),...(existing||{}),assetId,qrURL:url,x:existing?.x??(doc.canvas.width-side)/2,y:existing?.y??(doc.canvas.height-side)/2,width:side,height:side,crop:{x:0,y:0,width:1,height:1}};
 // Replacement regenerates a clean code, without inherited photo adjustments or clipping.
 for(const key of ['photoStyle','photoFrame','photoOriginalAssetId','photoCutoutAssetId','binding','animation','fillEffect'])delete element[key];element.binding=null;element.localOverride=false;element.opacity=1;element.rotation=0;
 let next={...doc,schemaVersion:Math.max(2,doc.schemaVersion),assets:{...doc.assets,[assetId]:asset},elements:existing?doc.elements.map(e=>e.id===existing.id?element:e):[...doc.elements,element]};
 const used=new Set(allElements(next).flatMap(e=>[e.assetId,e.photoOriginalAssetId,e.photoCutoutAssetId].filter(Boolean)));
 next={...next,assets:Object.fromEntries(Object.entries(next.assets).filter(([id])=>used.has(id)))};
 return {document:validateDocument(next),ids:[element.id]};
}
