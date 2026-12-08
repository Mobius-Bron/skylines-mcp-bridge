import{queryGame as q}from'./bridge-client.mjs';
const bs=(await q('get_buildings',{min_x:1100,min_z:350,max_x:1520,max_z:950,limit:200})).data.items.filter(x=>[36334,27199,8476,26351].includes(x.building_id));
for(const b of bs)console.log(JSON.stringify({building:b,utilities:(await q('sample_utilities',{x:b.position.x,z:b.position.z})).data,status:(await q('get_live_facility_status',{building_id:b.building_id})).data.status}));
for(const[x,z]of[[920,820],[1080,900],[1480,700],[1300,740]])console.log(JSON.stringify({x,z,grid:(await q('sample_utilities',{x,z})).data}));
console.log(JSON.stringify({economy:(await q('get_economy')).data.services.find(x=>x.service==='PublicTransport')}));
