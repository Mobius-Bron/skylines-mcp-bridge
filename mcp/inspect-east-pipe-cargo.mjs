import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const n=(await q('get_networks',{min_x:2050,min_z:-250,max_x:2270,max_z:30,limit:1000})).data;
const b=(await q('get_live_facility_status',{building_id:22843})).data;
await writeFile('artifacts/verification/east-pipe-cargo-inspection.json',JSON.stringify({n,b},null,2));console.log(JSON.stringify({water:n.items.filter(x=>x.prefab==='Water Pipe'),cargo:b}));
