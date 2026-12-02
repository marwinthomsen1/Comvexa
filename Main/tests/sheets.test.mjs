import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {DEFAULT_SHEET,validateSheetSource,cellPosition} from '../src/lib/editor/sheet-source.js';
import {calculateSheet,generateSheetDesign,sheetTable,parseSheetCSV,sheetCSV} from '../src/lib/editor/sheets.js';
import {designStore} from '../src/lib/editor/store.js';
import {portableEnvelope,parsePortable} from '../src/lib/connected/model.js';
import {clipboardPayload} from '../src/lib/editor/clipboard.js';
import {history,commit,undo} from '../src/lib/editor/document.js';
import {searchCommands} from '../src/lib/workspace-ui/commands.js';
const source=cells=>({...DEFAULT_SHEET,cells,range:{from:'A1',to:'B2'}});
const value=(cells,r=0,c=0)=>calculateSheet(source(cells))[r][c];
const ids=()=>{let n=0;return()=>`sheet-test-${++n}`;};
test('formula arithmetic uses precedence, parentheses, unary signs, powers and percentages',()=>{
 for(const [formula,expected] of [['=2+3*4',14],['=(2+3)*4',20],['=-2^2',-4],['=2^-2',.25],['=2^3^2',512],['=50%*200',100],['=1e2+0.5',100.5]])assert.equal(value([[formula,''],['','']]).value,expected,formula);
});
test('references and range functions recalculate transitively while ignoring text and empty cells in aggregates',()=>{
 let sheet=source([['10','20','=SUM(A1:B2)'],['Text','','=AVERAGE(A1:B2)'],['=COUNT(A1:B2)','=MIN(A1:B2)','=MAX(A1:B2)']]);
 let results=calculateSheet(sheet);assert.equal(results[0][2].value,30);assert.equal(results[1][2].value,15);assert.equal(results[2][0].value,2);assert.equal(results[2][1].value,10);assert.equal(results[2][2].value,20);
 sheet={...sheet,cells:sheet.cells.map((row,r)=>row.map((v,c)=>r===0&&c===0?'50':v))};results=calculateSheet(sheet);assert.equal(results[0][2].value,70);assert.equal(results[2][2].value,50);
 assert.equal(value([['=$B$1+SUM(2,3)','4'],['','']]).value,9);
 assert.equal(calculateSheet(DEFAULT_SHEET)[4][3].value,1520);
});
test('cycles, bad references, division by zero, text arithmetic and unsupported syntax fail per cell without execution',()=>{
 for(const [formula,error] of [['=1/0','#DIV/0!'],['=Z99','#REF!'],['=AVERAGE(B2:B2)','#DIV/0!'],['=NOPE(1)','#NAME?'],['=1+','#ERROR!'],['=2^10000','#NUM!'],['=globalThis.process.exit()','#ERROR!'],['=SUM(B2:A1)','#REF!']])assert.equal(value([[formula,''],['','']]).error,error,formula);
 const cycle=calculateSheet(source([['=B1','=A1'],['=A1+1','safe']]));assert.equal(cycle[0][0].error,'#CYCLE!');assert.equal(cycle[0][1].error,'#CYCLE!');assert.equal(cycle[1][0].error,'#CYCLE!');assert.equal(cycle[1][1].value,'safe');
 assert.equal(value([['=B1+1','words'],['','']]).error,'#VALUE!');
 assert.equal(calculateSheet({...DEFAULT_SHEET,title:'',range:{from:'',to:''}})[4][3].value,1520);
});
test('CSV import preserves blank cells and quoted text; exported values do not turn literal text into executable formulas',()=>{
 const cells=parseSheetCSV('\uFEFF"Shop, Manila",Value\r\n"A ""quoted"" label",0\r\n,3');assert.deepEqual(cells,[['Shop, Manila','Value'],['A "quoted" label','0'],['','3']]);
 const csv=sheetCSV(source([["'=2+2",'0'],["' @link",'-5']]));assert(csv.includes('"\'=2+2"'));assert(csv.includes('"\' @link"'));assert(csv.includes('"0"'));assert(csv.includes('"-5"'));
 for(const text of ['"unclosed','"done"bad,1','x'.repeat(65537),'A,B\n'+Array(21).fill('1,2').join('\n')])assert.throws(()=>parseSheetCSV(text));
 assert.deepEqual(parseSheetCSV(''),[['',''],['','']]);
});
test('spreadsheet source and formulas survive actual saves, portable backups and undo; snippets omit unrelated cell data',async()=>{
 const doc=generateSheetDesign(DEFAULT_SHEET,ids());assert.deepEqual(doc.sheetSource,DEFAULT_SHEET);assert(doc.elements.some(e=>e.type==='text'&&e.text==='1,520'));
 await designStore.save('sheet-save-test',doc,0);const saved=await designStore.load('sheet-save-test');assert.equal(calculateSheet(saved.document.sheetSource)[4][3].value,1520);
 assert.deepEqual(parsePortable(portableEnvelope(doc,[])).document,doc);
 const next=generateSheetDesign({...DEFAULT_SHEET,title:'New title'},ids());assert.deepEqual(undo(commit(history(doc),next)).present,doc);
 assert.equal(clipboardPayload(doc,doc.elements.map(e=>e.id)).document.sheetSource,undefined);
 assert(searchCommands('spreadsheet formula').some(c=>c.action.tool==='Spreadsheet'));
});
test('source and visual table limits reject unsupported sizes and formula errors in the selected range',()=>{
 assert.deepEqual(cellPosition('$H$20'),{row:19,col:7});assert.throws(()=>cellPosition('A0'));assert.throws(()=>validateSheetSource({...DEFAULT_SHEET,cells:[['Only one row','x']]}));
 assert.throws(()=>sheetTable({...DEFAULT_SHEET,range:{from:'',to:'D5'}}));assert.throws(()=>sheetTable({...DEFAULT_SHEET,range:{from:'D5',to:'A1'}}));
 assert.throws(()=>sheetTable({...DEFAULT_SHEET,range:{from:'A1',to:'H20'}}),/inside this sheet/);
 assert.throws(()=>sheetTable(source([['Head','Value'],['item','=1/0']])),/formula errors/);
 const cells=Array.from({length:20},()=>Array(8).fill('1'));assert.throws(()=>sheetTable({...DEFAULT_SHEET,cells,range:{from:'A1',to:'H20'}}),/2–8 rows/);
});
