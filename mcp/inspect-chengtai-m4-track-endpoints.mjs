import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const result={at:new Date().toISOString(),stations:[],nodes:[]};
for(const[id,x,z]of[[28446,480,-1256],[32380,-328,-516],[47544,376,-1984]]){const b=(await q('get_buildings',{min_x:x-8,max_x:x+8,min_z:z-8,max_z:z+8,limit:20})).data.items.find(b=>b.building_id===id);result.stations.push(b);result.nodes.push({near:id,items:(await q('get_network_nodes',{min_x:x-440,max_x:x+440,min_z:z-440,max_z:z+440,filter:'Metro',limit:300})).data.items});}
await writeFile('artifacts/verification/chengtai-m4-real-track-endpoints.json',JSON.stringify(result,null,2));console.log(JSON.stringify({stations:result.stations.map(b=>({id:b.building_id,position:b.position,nodes:b.network_nodes})),nodes:result.nodes.map(g=>({near:g.near,items:g.items.map(n=>({id:n.node_id,p:n.position,info:n.prefab,flags:n.flags,segments:n.segments}))}))}));

