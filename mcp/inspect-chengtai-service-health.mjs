import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const entries=[];for(const building_id of[21179,23662,42402,13365,48235]){const s=(await q('get_live_facility_status',{building_id})).data;entries.push({id:building_id,prefab:s.prefab,flags:s.flags,problems:s.problems,garbage_buffer:s.garbage_buffer,status:s.status,own_count:s.own_vehicle_count,own:s.own_vehicles.slice(0,10),guest_count:s.guest_vehicle_count,waste:s.waste});}
await writeFile('artifacts/verification/chengtai-opening-service-health.json',JSON.stringify({at:new Date().toISOString(),entries},null,2));console.log(JSON.stringify(entries));

