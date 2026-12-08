import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const bounds={min_x:-40,max_x:840,min_z:-2020,max_z:-1000},networks=(await q('get_networks',{...bounds,limit:1000})).data,buildings=(await q('get_buildings',{...bounds,limit:500})).data,points=[];
for(const z of[-1800,-1760,-1600,-1440,-1280,-1120])for(const x of[80,240,400,560,720])points.push({x,z,...(await q('sample_terrain',{x,z})).data});
await writeFile('artifacts/verification/east-ridge-river-terrace-survey.json',JSON.stringify({at:new Date().toISOString(),bounds,networks,buildings,points},null,2));
console.log(JSON.stringify({truncated:networks.truncated||buildings.truncated,roads:networks.items.filter(n=>/Road/.test(n.prefab)).map(n=>({id:n.segment_id,prefab:n.prefab,s:n.start,e:n.end,sn:n.start_node,en:n.end_node})),buildings:buildings.items.filter(b=>!['Electricity Pole','Water Pipe Junction'].includes(b.prefab)).map(b=>({id:b.building_id,name:b.prefab,p:b.position})),points}));

