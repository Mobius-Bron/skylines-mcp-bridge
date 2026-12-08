import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('east-railway-real-tracks-and-metro-link');
const rail=(await surveyNetworks()).data.items.filter(x=>x.prefab.includes('Train')&&x.prefab.includes('Track'));const g=new Map();for(const s of rail)for(const[a,b]of[[s.start_node,s.end_node],[s.end_node,s.start_node]]){if(!g.has(a))g.set(a,new Set());g.get(a).add(b);}
const queue=[30152],seen=new Set(queue);while(queue.length)for(const n of g.get(queue.shift())??[])if(!seen.has(n)){seen.add(n);queue.push(n);}if(!seen.has(20344)||!seen.has(23254))throw new Error('Rail station is not connected to both original nodes');
const lines=(await q('get_live_transport')).data.items;const metro=lines.find(x=>x.line_id===134);if(!metro?.complete)throw new Error('M4 incomplete');
f.record.reconciliation={at:new Date().toISOString(),followup:'train-station-close-terminal-and-m4-completion',line_id:134,reason:'Initial stop insertion failed while east station lacked electricity; existing line completed after terminal power correction. Original failed operation retained.'};
const proof={at:new Date().toISOString(),session:f.record.session_id,physical_rail_connection_to_both_original_nodes:true,north_original_node:20344,south_original_node:23254,metro};
await writeFile('artifacts/verification/east-railway-link-topology.json',JSON.stringify(proof,null,2));await f.finish();
for(const building_id of[36334,27199,26351,8476,26390]){const s=(await q('get_live_facility_status',{building_id})).data;console.log(JSON.stringify({building_id,flags:s.flags,problems:s.problems,status:s.status,own_vehicles:s.own_vehicles.length}));}
console.log(JSON.stringify({lines:lines.filter(x=>x.complete).map(x=>({name:x.name,id:x.line_id,vehicles:x.vehicles,riders:x.resident_passengers_native_average,length:x.length}))}));
