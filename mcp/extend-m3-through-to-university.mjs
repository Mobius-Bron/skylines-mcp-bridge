import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('m3-south-bay-university-through-service');
const before=(await q('get_live_transport')).data.items.find(l=>l.line_id===140),beforePaths=(await q('get_live_line_paths',{line_id:140})).data;
if(!before.complete)throw new Error('M3 must be a complete real operating line');
const changes=[];for(const[label,index,station_id]of[['southgate_first',2,30675],['university_terminal',3,9015],['southgate_return',4,30675],['southridge_bay_return',2,26532]])changes.push(await f.mutate(label,'insert_live_metro_stop',{line_id:140,index,station_id}));
changes.push(await f.mutate('through_service_name','rename_live_line',{line_id:140,name:'M3 南湾会展大学贯通线'}));
const after=(await q('get_live_transport')).data.items.find(l=>l.line_id===140);
await writeFile('artifacts/verification/m3-south-bay-university-through-service.json',JSON.stringify({at:new Date().toISOString(),before,beforePaths,changes,after,paths:(await q('get_live_line_paths',{line_id:140})).data,note:'Native line insertions on existing double-track M2 corridor; no new station, track, demolition or forced dispatch. Observe every segment readiness, natural trains, loads and waits.'},null,2));await f.finish();console.log(JSON.stringify({before,after}));
