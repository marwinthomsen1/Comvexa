export const FLOW_FORMATS={a4:{name:'A4',width:2480,height:3508},letter:{name:'US Letter',width:2550,height:3300}};
export const FLOW_BLOCKS=['heading','paragraph','bullet','numbered','break'];
export const DEFAULT_FLOW={version:1,title:'Untitled document',format:'a4',font:'Arial',size:12,spacing:1.5,margin:'normal',numberPages:true,blocks:[{id:'intro-title',type:'heading',text:'Your document title'},{id:'intro-body',type:'paragraph',text:'Start writing here. Your words will flow onto new pages as your document grows.'}]};
export function validateFlowSource(v){
 const check=(ok,message)=>{if(!ok)throw Error(message);};
 check(v&&v.version===1&&typeof v.title==='string'&&v.title.trim()&&v.title.length<=80,'Give your document a title up to 80 characters.');
 check(Object.hasOwn(FLOW_FORMATS,v.format)&&['Arial','Georgia','Verdana'].includes(v.font)&&Number.isInteger(v.size)&&v.size>=10&&v.size<=18&&[1.2,1.5,1.8].includes(v.spacing)&&['normal','wide'].includes(v.margin)&&typeof v.numberPages==='boolean','Choose supported document page and text settings.');
 check(Array.isArray(v.blocks)&&v.blocks.length>=1&&v.blocks.length<=100,'Use 1–100 document sections.');
 const ids=new Set();let total=0;
 const blocks=v.blocks.map(b=>{
  check(b&&typeof b.id==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(b.id)&&!ids.has(b.id)&&FLOW_BLOCKS.includes(b.type)&&typeof b.text==='string'&&b.text.length<=5000,'Each section needs a unique ID, a supported type and up to 5,000 characters.');
  check(![...b.text].some(c=>{const n=c.codePointAt(0);return n<32&&!['\n','\t','\r'].includes(c);}), 'Remove control characters from document text.');
  ids.add(b.id);total+=b.text.length;return {id:b.id,type:b.type,text:b.type==='break'?'':b.text};
 });
 check(total<=50000,'Use up to 50,000 characters per document.');
 return {version:1,title:v.title.trim(),format:v.format,font:v.font,size:v.size,spacing:v.spacing,margin:v.margin,numberPages:v.numberPages,blocks};
}
export function textToFlowBlocks(text,idFactory=()=>crypto.randomUUID()){
 if(typeof text!=='string'||text.length>50000)throw Error('Import up to 50,000 text characters.');
 const paragraphs=text.replace(/^\uFEFF/,'').replaceAll('\r\n','\n').split(/\n\s*\n/);
 const blocks=paragraphs.map(text=>({id:idFactory(),type:'paragraph',text}));
 validateFlowSource({...DEFAULT_FLOW,blocks});return blocks;
}
