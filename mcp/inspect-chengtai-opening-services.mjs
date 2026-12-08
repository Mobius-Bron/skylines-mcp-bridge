import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const report={at:new Date().toISOString(),landfills:[],districts:(await q('get_live_districts')).data,eden:(await q('get_live_progression_conditions',{filter:'Eden Project Prerequisites',limit:10})).data};
for(const building_id of[13365,46661,48235,40627]){const x=(await q('get_live_facility_status',{building_id})).data;report.landfills.push({id:building_id,flags:x.flags,problems:x.problems,waste:x.waste,vehicles:x.own_vehicle_count});}
await writeFile('artifacts/verification/chengtai-opening-landfill-and-district-status.json',JSON.stringify(report,null,2));console.log(JSON.stringify({landfills:report.landfills,eden:report.eden,districts:report.districts.items.map(d=>({id:d.district_id,name:d.name}))}));

