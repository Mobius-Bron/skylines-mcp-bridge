import{queryGame as q}from'./bridge-client.mjs';
for(const b of [[-2080,-380,-1990,-300],[-2340,-174,-2270,-110]]){console.log(JSON.stringify((await q('get_buildings',{min_x:b[0],min_z:b[1],max_x:b[2],max_z:b[3],limit:100})).data));}
console.log(JSON.stringify({fire:(await q('get_live_facility_status',{building_id:3048})).data,metro:(await q('get_buildings',{min_x:2410,min_z:50,max_x:2510,max_z:190,limit:50})).data.items.find(x=>x.building_id===27747)}));
