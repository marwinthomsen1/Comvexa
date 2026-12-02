export const TABLE_LIMITS={rows:8,columns:4};
export const DEFAULT_TABLE={version:1,header:true,color:'#8955ed',ink:'#272247',cells:[['Item','Price','Quantity'],['Product A','₱250','2'],['Product B','₱180','3']]};
export function validateTable(v){
 const color=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s);
 if(!v||v.version!==1||typeof v.header!=='boolean'||!color(v.color)||!color(v.ink)||!Array.isArray(v.cells)||v.cells.length<2||v.cells.length>TABLE_LIMITS.rows||!Array.isArray(v.cells[0])||v.cells[0].length<1||v.cells[0].length>TABLE_LIMITS.columns||v.cells.some(row=>!Array.isArray(row)||row.length!==v.cells[0].length||row.some(s=>typeof s!=='string'||s.length>200)))throw Error('Use a rectangular table with 2–8 rows, 1–4 columns and up to 200 characters per cell.');
 return {version:1,header:v.header,color:v.color,ink:v.ink,cells:v.cells.map(row=>[...row])};
}
