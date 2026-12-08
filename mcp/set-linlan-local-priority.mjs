import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('green-transition-linlan-native-priority-road');
const before=(await q('get_live_road_priority',{segment_id:15392})).data;
const result=await f.mutate('normal_native_road_priority','set_live_road_priority',{segment_id:15392,enabled:true});
await writeFile('artifacts/verification/linlan-green-priority-road.json',JSON.stringify({at:new Date().toISOString(),before,result,interchange:(await q('get_live_road_priority',{segment_id:18683})).data,note:'Native named-road priority only. Existing signalized interchange retained; no universal removal of traffic lights. Congestion outcome needs subsequent observation.'},null,2));await f.finish();console.log(JSON.stringify(result));
