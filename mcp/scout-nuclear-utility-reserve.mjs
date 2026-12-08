import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const bounds={min_x:-2880,max_x:-2380,min_z:-1640,max_z:-1280};
const networks=(await q('get_networks',{...bounds,limit:1000})).data,buildings=(await q('get_buildings',{...bounds,limit:500})).data;
await writeFile('artifacts/verification/nuclear-utility-reserve-survey.json',JSON.stringify({at:new Date().toISOString(),networks,buildings},null,2));console.log(JSON.stringify({roads:networks.items.filter(n=>/Road/.test(n.prefab)).map(n=>({id:n.segment_id,prefab:n.prefab,s:n.start,e:n.end,sn:n.start_node,en:n.end_node})),buildings:buildings.items.map(b=>({id:b.building_id,name:b.prefab,p:b.position}))}));
