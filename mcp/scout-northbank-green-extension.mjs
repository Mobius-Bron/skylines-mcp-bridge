import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const bounds={min_x:-1840,max_x:-880,min_z:240,max_z:920};
const networks=(await q('get_networks',{...bounds,limit:1000})).data,buildings=(await q('get_buildings',{...bounds,limit:500})).data,landfill=(await q('get_live_facility_status',{building_id:48007})).data;
if(networks.truncated||buildings.truncated)throw new Error('Scout requires complete bounded topology');
const terrain=[];for(const z of[400,560,720,880])for(const x of[-1760,-1600,-1440,-1280,-1120,-960])terrain.push({x,z,...(await q('sample_terrain',{x,z})).data});
await writeFile('artifacts/verification/northbank-green-extension-scout.json',JSON.stringify({at:new Date().toISOString(),bounds,networks,buildings,terrain,landfill},null,2));
console.log(JSON.stringify({landfill:{flags:landfill.flags,problems:landfill.problems,waste:landfill.waste},roads:networks.items.filter(n=>/Road/.test(n.prefab)).map(n=>({id:n.segment_id,prefab:n.prefab,s:n.start,e:n.end,sn:n.start_node,en:n.end_node})),buildings:buildings.items.filter(b=>!['Electricity Pole','Water Pipe Junction'].includes(b.prefab)).map(b=>({id:b.building_id,name:b.prefab,p:b.position})),terrain}));

