import{queryGame as q}from'./bridge-client.mjs';
for(const name of ['Fire_Station_EU','Police Headquarters EU','Library 01','Eldercare 01','Child Health Center 01','StatueOfWealth']){const p=(await q('get_live_prefab',{name})).data;console.log(JSON.stringify({name,width:p.width,length:p.length,cost:p.construction_cost_raw,unlocked:p.unlocked}));}
const b=(await q('get_buildings',{min_x:-2530,min_z:-1660,max_x:-2330,max_z:-1580,limit:100})).data.items.find(x=>x.building_id===30675);console.log(JSON.stringify({source_metro:b}));
