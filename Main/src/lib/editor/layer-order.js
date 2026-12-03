import {validateDocument} from './document.js';

// Layers are stored back-to-front; the panel displays them in reverse.
const keyOf = element => element.groupId ? `group:${element.groupId}` : `layer:${element.id}`;
export function moveLayer(doc, sourceId, targetId, placement) {
  const source=doc.elements.find(element=>element.id===sourceId), target=doc.elements.find(element=>element.id===targetId);
  if(!source||!target||!['above','below'].includes(placement)||keyOf(source)===keyOf(target)) return doc;
  const sourceKey=keyOf(source), targetKey=keyOf(target), moving=doc.elements.filter(element=>keyOf(element)===sourceKey);
  if(moving.some(element=>element.locked||element.hidden)) return doc;
  const remaining=doc.elements.filter(element=>keyOf(element)!==sourceKey);
  const indices=remaining.flatMap((element,index)=>keyOf(element)===targetKey?[index]:[]);
  const insertion=placement==='above'?indices[indices.length-1]+1:indices[0];
  const elements=[...remaining.slice(0,insertion),...moving,...remaining.slice(insertion)];
  if(elements.every((element,index)=>element===doc.elements[index])) return doc;
  return validateDocument({...doc,elements});
}
export function adjacentLayer(doc,sourceId,direction){
  const source=doc.elements.find(element=>element.id===sourceId);if(!source)return null;
  const keys=[...new Set([...doc.elements].reverse().map(keyOf))],index=keys.indexOf(keyOf(source)),neighbor=keys[index+direction];
  return neighbor?doc.elements.find(element=>keyOf(element)===neighbor)?.id||null:null;
}
export function layerCanMove(doc,id){const source=doc.elements.find(element=>element.id===id);return !!source&&!doc.elements.some(element=>keyOf(element)===keyOf(source)&&(element.locked||element.hidden));}
