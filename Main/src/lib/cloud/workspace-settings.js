import {PLANNER_KEY,validatePlanner} from '../planner/model.js';
import {BOARDS_KEY,validateBoard} from '../whiteboard/model.js';
import {WEB_KEY,validateWeb} from '../web-author/model.js';
export const WORKSPACE_KEYS=[PLANNER_KEY,BOARDS_KEY,WEB_KEY];
export function validateWorkspaceSetting(key,raw){
 if(typeof raw!=='string'||raw.length>6000000)throw Error('Workspace data exceeds the beta sync limit.');
 const value=JSON.parse(raw);
 if(key===PLANNER_KEY)return validatePlanner(value);
 if(!Array.isArray(value)||value.length>20)throw Error('Invalid workspace collection.');
 const result=value.map(key===BOARDS_KEY?validateBoard:validateWeb);
 if(new Set(result.map(v=>v.id)).size!==result.length)throw Error('Duplicate workspace item.');
 return result;
}
