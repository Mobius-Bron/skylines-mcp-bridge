import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const b=(await q('get_buildings',{min_x:1380,min_z:490,max_x:1400,max_z:510,limit:100})).data.items.find(x=>x.building_id===36334);
const nets=(await q('get_networks',{min_x:1360,min_z:420,max_x:1440,max_z:580,limit:1000})).data;
const lines=nets.items.filter(x=>x.prefab==='Train Line');
const report={at:new Date().toISOString(),station:{id:b.building_id,flags:b.flags,problems:b.problems,nodes:b.network_nodes.map(x=>({id:x.node_id,prefab:x.prefab,flags:x.flags,position:x.position,segments:x.segments}))},intercity_virtual_paths:lines,facility:(await q('get_live_facility_status',{building_id:36334})).data};
await writeFile('artifacts/verification/east-intercity-path-diagnosis.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
