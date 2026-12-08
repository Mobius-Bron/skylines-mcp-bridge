import{queryGame as q}from'./bridge-client.mjs';
const a={min_x:-2700,min_z:-770,max_x:-2100,max_z:-50};
const nets=(await q('get_networks',{...a,limit:1000})).data.items;
console.log(JSON.stringify({roads:nets.filter(x=>/Road/.test(x.prefab)),pipes:nets.filter(x=>x.prefab==='Water Pipe'),power:nets.filter(x=>x.prefab==='Power Line')}));
console.log(JSON.stringify({buildings:(await q('get_buildings',{...a,limit:500})).data.items.filter(x=>!['Water Pipe Junction','Electricity Pole'].includes(x.prefab)).map(x=>({id:x.building_id,prefab:x.prefab,p:x.position}))}));
