import{queryGame as q}from'./bridge-client.mjs';
console.log(JSON.stringify((await q('get_live_prefab',{name:'Crematory'})).data));
for(const b of [[-2088,-390,-1980,-320],[-2336,-390,-2250,-320]])console.log(JSON.stringify((await q('get_buildings',{min_x:b[0],min_z:b[1],max_x:b[2],max_z:b[3],limit:100})).data));
