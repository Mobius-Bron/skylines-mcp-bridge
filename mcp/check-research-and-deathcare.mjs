import{queryGame as q}from'./bridge-client.mjs';
const ids=[15980,14773,13474,48156,26840,35956,27747];for(const building_id of ids){const s=(await q('get_live_facility_status',{building_id})).data;console.log(JSON.stringify({id:building_id,flags:s.flags,problems:s.problems,status:s.status,vehicles:s.own_vehicle_count}));}
const n=(await q('get_network_nodes',{min_x:2158,min_z:340,max_x:2162,max_z:680,filter:'Power Line',limit:100})).data;console.log(JSON.stringify({nodes:n.items}));
console.log(JSON.stringify({metro5:(await q('get_live_transport')).data.items.find(x=>x.line_id===74)}));
