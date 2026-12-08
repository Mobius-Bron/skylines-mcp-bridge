import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const b={min_x:2100,min_z:-500,max_x:2880,max_z:900};const n=(await q('get_networks',{...b,limit:1000})).data,buildings=(await q('get_buildings',{...b,limit:500})).data;
const original=n.items.filter(x=>x.flags.includes('Original')),obstacles=buildings.items.filter(x=>!['Electricity Pole','Water Pipe Junction'].includes(x.prefab));
await writeFile('artifacts/verification/research-sector-original-corridors.json',JSON.stringify({at:new Date().toISOString(),original,buildings:obstacles,networks:n},null,2));console.log(JSON.stringify({original,buildings:obstacles.map(x=>({id:x.building_id,prefab:x.prefab,p:x.position}))}));
