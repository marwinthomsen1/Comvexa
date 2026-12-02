import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {validateAI,responseText,serviceCapabilities} from '../src/lib/integrations/model.js';
import {findTools,TOOL_DIRECTORY} from '../src/lib/workspace-ui/tool-directory.js';
import {validateWorkspaceSetting} from '../src/lib/cloud/workspace-settings.js';
import {PLANNER_KEY} from '../src/lib/planner/model.js';
import {BOARDS_KEY,newBoard} from '../src/lib/whiteboard/model.js';
import {WEB_KEY,newWeb} from '../src/lib/web-author/model.js';
let serial=0;const id=()=>`id-${++serial}`;
test('online tools require explicit enablement and service credentials without exposing them',()=>{assert.deepEqual(serviceCapabilities({}),{ai:false,email:false,sharing:false,publishing:false});const flags=serviceCapabilities({COMVEXA_AI_ENABLED:'true',OPENAI_API_KEY:'private',COMVEXA_AI_MODEL:'chosen',COMVEXA_EMAIL_ENABLED:'true',RESEND_API_KEY:'private',COMVEXA_EMAIL_FROM:'sender@example.com'});assert.equal(flags.ai,true);assert.equal(flags.email,true);assert.equal(JSON.stringify(flags).includes('private'),false);assert.equal(serviceCapabilities({OPENAI_API_KEY:'private'}).ai,false);});
test('AI inputs and output are bounded; unsupported tasks and incomplete output fail',()=>{assert.deepEqual(validateAI({task:'write',text:'  Hello  '}),{task:'write',text:'Hello'});for(const value of [{task:'__proto__',text:'abc'},{task:'write',text:' '},{task:'write',text:'a'.repeat(4001)}])assert.throws(()=>validateAI(value));assert.equal(responseText({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'Draft'}]}]}),'Draft');assert.throws(()=>responseText({status:'incomplete',output:[]}));assert.throws(()=>responseText({status:'completed',output:[]}));});
test('tool directory leads to existing routes and exposes tools through ordinary search',async()=>{for(const tool of TOOL_DIRECTORY)await access(new URL('../src/app'+tool.href.split('?')[0]+'/page.js',import.meta.url));assert.equal(findTools('whiteboard')[0].id,'whiteboards');assert.ok(findTools('video').some(t=>t.id==='design'));assert.equal(findTools('zzzzzz').length,0);assert.equal(new Set(TOOL_DIRECTORY.map(t=>t.id)).size,TOOL_DIRECTORY.length);});
test('workspace sync validates planner, board and HTML-source collections',()=>{const board=newBoard(id(),'flow',id),web=newWeb('website',id(),id);assert.deepEqual(validateWorkspaceSetting(BOARDS_KEY,JSON.stringify([board])),[board]);assert.deepEqual(validateWorkspaceSetting(WEB_KEY,JSON.stringify([web])),[web]);assert.deepEqual(validateWorkspaceSetting(PLANNER_KEY,'[]'),[]);assert.throws(()=>validateWorkspaceSetting(BOARDS_KEY,JSON.stringify([board,board])));assert.throws(()=>validateWorkspaceSetting(WEB_KEY,'[{"kind":"script"}]'));assert.throws(()=>validateWorkspaceSetting(PLANNER_KEY,'{}'));});
test('beta database enforces quotas, invitations, member authorization, revision conflicts and public website ownership',async()=>{
 const db=new PGlite();try{
 await db.exec(await readFile(new URL('../supabase/tests/bootstrap.sql',import.meta.url),'utf8'));
 await db.exec(await readFile(new URL('../supabase/migrations/202612020001_beta_services.sql',import.meta.url),'utf8'));
 const A='00000000-0000-4000-8000-000000000001',B='00000000-0000-4000-8000-000000000002';
 const as=async user=>{await db.exec('reset role;set role authenticated;');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[user]);};
 const action=async(name,boardId=null,payload=null,rev=null,token=null)=>(await db.query('select public.shared_board_action($1,$2,$3,$4,$5) as result',[name,boardId,payload?JSON.stringify(payload):null,rev,token])).rows[0].result;
 await as(A);for(let i=0;i<20;i++)assert.equal((await db.query("select public.reserve_beta_usage('ai') as allowed")).rows[0].allowed,true);assert.equal((await db.query("select public.reserve_beta_usage('ai') as allowed")).rows[0].allowed,false);await assert.rejects(db.query('update public.beta_usage set uses=0'));
 const board=newBoard(id(),'flow',id),created=await action('create',null,board);assert.equal(created.revision,1);
 await assert.rejects(action('create',null,{...board,nodes:[{...board.nodes[0],color:'bad'}]}));
 const invite=await action('invite',created.id);assert.ok(invite.token);await assert.rejects(db.query('select invite_token from public.shared_boards'));
 await as(B);assert.equal((await db.query('select id from public.shared_boards')).rows.length,0);await assert.rejects(action('save',created.id,board,1));await assert.rejects(action('join',null,null,null,created.id));await action('join',null,null,null,invite.token);assert.equal((await db.query('select id from public.shared_boards')).rows.length,1);
 const updated={...board,name:'Team update'};assert.equal((await action('save',created.id,updated,1)).revision,2);await assert.rejects(action('save',created.id,board,1),/shared_revision_conflict/);await assert.rejects(action('invite',created.id));
 await as(A);await action('revoke',created.id);await as(B);assert.equal((await db.query('select id from public.shared_boards')).rows.length,0);await assert.rejects(action('join',null,null,null,invite.token));
 await as(A);const website=newWeb('website',id(),id),published=(await db.query('insert into public.published_websites(owner_id,source_id,document) values($1,$2,$3) returning id',[A,website.id,JSON.stringify(website)])).rows[0].id;
 await as(B);assert.equal((await db.query('select id from public.published_websites')).rows.length,0);assert.equal((await db.query('delete from public.published_websites where id=$1 returning id',[published])).rows.length,0);
 await db.exec("reset role;set role anon;select set_config('request.jwt.claim.sub','',false)");assert.deepEqual((await db.query('select public.read_published_website($1) as doc',[published])).rows[0].doc,website);await assert.rejects(db.query('select * from public.published_websites'));await assert.rejects(db.query("select public.reserve_beta_usage('ai')"));await assert.rejects(action('join',null,null,null,invite.token));
 }finally{await db.close();}
});
