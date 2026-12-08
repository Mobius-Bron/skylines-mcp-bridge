import{queryGame as q}from'./bridge-client.mjs';
const n=(await q('get_network_nodes',{min_x:-1020,min_z:-1801,max_x:-800,max_z:-1799,filter:'Road',limit:100})).data.items;console.log(JSON.stringify({road_nodes:n}));
console.log(JSON.stringify({oil:(await q('get_live_facility_status',{building_id:14496})).data,city:(await q('get_city_summary')).data}));
