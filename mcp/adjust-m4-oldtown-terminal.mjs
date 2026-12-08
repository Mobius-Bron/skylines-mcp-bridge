import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('m4-native-north-junction-oldtown-terminal');
const before=(await q('get_live_line_routes',{line_id:218})).data;
const change=await f.mutate('oldtown_terminal_native_move','move_live_metro_stop',{line_id:218,index:0,station_id:46946});
await f.mutate('name_native_terminal','rename_live_line',{line_id:218,name:'M4 老城澄台东岭线'});
await writeFile('artifacts/verification/m4-oldtown-terminal-normal-edit.json',JSON.stringify({at:new Date().toISOString(),before,change,note:'Native actual routes showed direct north connection unused for SouthCampus; existing junction turn geometry favors OldTown. Platform building preview returns midpoint rather than distinct directional stops; new platform mover was NOT used and is hidden from MCP pending distinct native candidates. Route and length must be verified after simulation resumes.'},null,2));await f.finish();console.log(JSON.stringify(change));

