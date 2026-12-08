import{queryGame as q}from'./bridge-client.mjs';
const bounds={min_x:2100,min_z:-460,max_x:2450,max_z:-330};
console.log(JSON.stringify({networks:(await q('get_networks',{...bounds,limit:1000})).data.items,buildings:(await q('get_buildings',{...bounds,limit:500})).data.items.map(x=>({id:x.building_id,prefab:x.prefab,position:x.position,flags:x.flags}))}));
