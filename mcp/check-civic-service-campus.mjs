import{queryGame as q}from'./bridge-client.mjs';
for(const building_id of[18271,36651,11653,4939,2208]){const d=(await q('get_live_facility_status',{building_id})).data;console.log(JSON.stringify({building_id,flags:d.flags,problems:d.problems,status:d.status}));}
console.log(JSON.stringify({city:(await q('get_city_summary')).data}));
