export const SHEET_LIMITS={rows:20,columns:8,cell:200};
export const DEFAULT_SHEET={version:1,title:'Sales worksheet',range:{from:'A1',to:'D5'},color:'#8955ed',cells:[['Item','Price','Quantity','Total'],['Product A','250','2','=B2*C2'],['Product B','180','3','=B3*C3'],['Product C','120','4','=B4*C4'],['Total','','','=SUM(D2:D4)']]};
export const cellAddress=(row,col)=>`${String.fromCharCode(65+col)}${row+1}`;
export function cellPosition(address){const match=/^\$?([A-H])\$?([1-9]|1\d|20)$/i.exec(address);if(!match)throw Error('Choose a cell from A1 to H20.');return {row:Number(match[2])-1,col:match[1].toUpperCase().charCodeAt(0)-65};}
export function validateSheetSource(v){
 if(!v||typeof v.title!=='string'||!v.title.trim()||v.title.length>80)throw Error('Name your sheet using 1–80 characters.');
 if(v.version!==1||!/^#[a-f0-9]{6}$/i.test(v.color)||!Array.isArray(v.cells)||v.cells.length<2||v.cells.length>20||!Array.isArray(v.cells[0])||v.cells[0].length<2||v.cells[0].length>8||v.cells.some(row=>!Array.isArray(row)||row.length!==v.cells[0].length||row.some(cell=>typeof cell!=='string'||cell.length>200)))throw Error('Use 2–20 rows, 2–8 columns and up to 200 characters per cell.');
 if(!v.range||typeof v.range.from!=='string'||typeof v.range.to!=='string')throw Error('Choose the table’s first and last cells.');
 cellPosition(v.range.from);cellPosition(v.range.to);
 return {version:1,title:v.title.trim(),color:v.color,range:{from:v.range.from.toUpperCase(),to:v.range.to.toUpperCase()},cells:v.cells.map(row=>[...row])};
}
