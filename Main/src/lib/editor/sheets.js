import {validateSheetSource,cellPosition} from './sheet-source.js';
import {newDesign,validateDocument} from './document.js';
import {insertTable} from './tables.js';
class SheetError extends Error{constructor(code){super(code);this.code=code;}}
const fail=code=>{throw new SheetError(code);};
const numeric=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
const scalar=v=>{if(v===null)return 0;if(typeof v!=='number')return fail('#VALUE!');return v;};
const finite=v=>Number.isFinite(v)?v:fail('#NUM!');
export function calculateSheet(input){
 // Calculations remain available while the user is editing a title or partial output range.
 const source=validateSheetSource({...input,title:input.title?.trim()?input.title:'Untitled sheet',range:{from:'A1',to:'A2'}}),cache=new Map(),active=new Set();
 function cell(row,col){
  if(row<0||col<0||row>=source.cells.length||col>=source.cells[0].length)return fail('#REF!');
  const key=`${row}:${col}`,saved=cache.get(key);if(saved){if(saved.error)return fail(saved.error);return saved.value;}
  if(active.has(key))return fail('#CYCLE!');active.add(key);
  try{const raw=source.cells[row][col],text=raw.trim();let value;
   if(text.startsWith('='))value=formula(text.slice(1));else if(raw.startsWith("'"))value=raw.slice(1);else if(!text)value=null;else value=numeric.test(text)?finite(Number(text)):raw;
   cache.set(key,{value});return value;
  }catch(e){cache.set(key,{error:e.code||'#ERROR!'});throw e;}finally{active.delete(key);}
 }
 function reference(token){let pos;try{pos=cellPosition(token);}catch{return fail('#REF!');}return pos;}
 function formula(text){
  const tokens=[],regex=/\s*((?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|\$?[A-Za-z]+\$?\d+|[A-Za-z_]+|[()+\-*/^:,%])/iy;let offset=0;
  while(offset<text.length){if(!text.slice(offset).trim())break;regex.lastIndex=offset;const match=regex.exec(text);if(!match)return fail('#ERROR!');tokens.push(match[1]);offset=regex.lastIndex;}
  let index=0;const take=token=>tokens[index]===token?(index++,true):false;
  function primary(){
   if(take('(')){const result=expression();if(!take(')'))return fail('#ERROR!');return result;}
   const token=tokens[index++];if(!token)return fail('#ERROR!');
   if(numeric.test(token))return finite(Number(token));
   if(/^\$?[a-z]+\$?\d+$/i.test(token)){
    const a=reference(token);if(!take(':'))return cell(a.row,a.col);
    const b=reference(tokens[index++]||'');if(b.row<a.row||b.col<a.col)return fail('#REF!');const values=[];
    for(let r=a.row;r<=b.row;r++)for(let c=a.col;c<=b.col;c++)values.push(cell(r,c));return values;
   }
   const name=token.toUpperCase();if(!['SUM','AVERAGE','MIN','MAX','COUNT'].includes(name))return fail('#NAME?');if(!take('('))return fail('#ERROR!');
   const args=[];if(!take(')')){do{args.push(expression());}while(take(','));if(!take(')'))return fail('#ERROR!');}
   const values=args.flat().filter(v=>typeof v==='number');
   if(name==='COUNT')return values.length;if(name==='SUM')return finite(values.reduce((a,b)=>a+b,0));if(name==='AVERAGE')return values.length?finite(values.reduce((a,b)=>a+b,0)/values.length):fail('#DIV/0!');
   return values.length?(name==='MIN'?Math.min(...values):Math.max(...values)):0;
  }
  function postfix(){let value=primary();while(take('%'))value=scalar(value)/100;return value;}
  function power(){let value=postfix();if(take('^'))value=finite(scalar(value)**scalar(unary()));return value;}
  function unary(){if(take('+'))return scalar(unary());if(take('-'))return -scalar(unary());return power();}
  function product(){let value=unary();while(['*','/'].includes(tokens[index])){const op=tokens[index++],right=scalar(unary()),left=scalar(value);if(op==='/'&&right===0)return fail('#DIV/0!');value=finite(op==='*'?left*right:left/right);}return value;}
  function expression(){let value=product();while(['+','-'].includes(tokens[index])){const op=tokens[index++],right=scalar(product()),left=scalar(value);value=finite(op==='+'?left+right:left-right);}return value;}
  const result=expression();if(index!==tokens.length||Array.isArray(result))return fail('#ERROR!');return result;
 }
 return source.cells.map((row,r)=>row.map((_,c)=>{try{return {value:cell(r,c),error:null};}catch(e){return {value:null,error:e.code||'#ERROR!'};}}));
}
export function sheetDisplay(result){return result.error|| (result.value===null?'':typeof result.value==='number'?new Intl.NumberFormat('en-US',{maximumFractionDigits:8}).format(result.value):result.value);}
export function sheetTable(input,results=calculateSheet(input)){
 const source=validateSheetSource(input),a=cellPosition(source.range.from),b=cellPosition(source.range.to);
 if(b.row<a.row||b.col<a.col||b.row>=source.cells.length||b.col>=source.cells[0].length)throw Error('Choose a range inside this sheet, from top-left to bottom-right.');
 if(b.row-a.row+1<2||b.row-a.row+1>8||b.col-a.col+1>4)throw Error('Choose 2–8 rows and up to 4 columns for a design table.');
 const cells=[];for(let r=a.row;r<=b.row;r++){const row=[];for(let c=a.col;c<=b.col;c++){if(results[r][c].error)throw Error('Fix formula errors in the selected range before creating a table.');const text=sheetDisplay(results[r][c]);if(text.length>200)throw Error('A calculated cell is too long for a design table.');row.push(text);}cells.push(row);}
 return {version:1,header:true,color:source.color,ink:'#272247',cells};
}
export function generateSheetDesign(input,idFactory=()=>crypto.randomUUID(),measure){const source=validateSheetSource(input),table=sheetTable(source),base=newDesign(source.title,1600,1000),result=insertTable(base,table,idFactory,null,measure);return validateDocument({...result.document,sheetSource:source});}
export function parseSheetCSV(input){
 if(typeof input!=='string'||input.length>65536)throw Error('Choose a CSV smaller than 64 KB.');
 const text=input.replace(/^\uFEFF/,''),rows=[];let row=[],value='',quoted=false,closed=false;
 const pushCell=()=>{if(value.length>200)throw Error('CSV cells may contain up to 200 characters.');row.push(value);if(row.length>8)throw Error('Import up to 8 columns.');value='';closed=false;};
 const pushRow=()=>{pushCell();rows.push(row);row=[];if(rows.length>20)throw Error('Import up to 20 rows.');};
 for(let i=0;i<text.length;i++){const ch=text[i];if(quoted){if(ch==='"'){if(text[i+1]==='"'){value+='"';i++;}else{quoted=false;closed=true;}}else value+=ch;}
  else if(ch===',' )pushCell();else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;pushRow();}
  else if(ch==='"'&&!value&&!closed)quoted=true;else{if(closed||ch==='"')throw Error('Check CSV quotation marks.');value+=ch;}
 }
 if(quoted)throw Error('A CSV quote is not closed.');if(value||row.length||closed)pushRow();
 const width=Math.max(2,...rows.map(r=>r.length));while(rows.length<2)rows.push([]);return rows.map(r=>Array.from({length:width},(_,i)=>r[i]||''));
}
export function sheetCSV(input){return calculateSheet(input).map(row=>row.map(result=>{let value=result.error||result.value||'';if(typeof result.value==='number')value=String(result.value);else if(/^\s*[=+@-]/.test(value))value="'"+value;return '"'+String(value).replaceAll('"','""')+'"';}).join(',')).join('\r\n');}
