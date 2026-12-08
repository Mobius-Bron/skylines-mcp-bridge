import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const n=(await q('get_networks',{min_x:-1920,min_z:280,max_x:-1600,max_z:430,limit:300})).data,b=(await q('get_buildings',{min_x:-1860,min_z:300,max_x:-1620,max_z:420,limit:300})).data;
const samples=[];for(const[x,z]of[[-1800,344],[-1720,344],[-1660,320]])samples.push({x,z,...(await q('sample_terrain',{x,z})).data});
await writeFile('artifacts/verification/west-regional-emergency-services-site-survey.json',JSON.stringify({at:new Date().toISOString(),n,b,samples},null,2));console.log(JSON.stringify({roads:n.items.filter(s=>/Road/.test(s.prefab)).map(s=>({id:s.segment_id,a:s.start,b:s.end})),buildings:b.items,samples}));
