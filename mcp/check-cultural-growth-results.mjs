import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const result={at:new Date().toISOString(),city:(await q('get_city_summary')).data,audit:(await q('get_live_city_audit')).data,facilities:[]};
for(const id of[33367,1520,6623,10124]){const tool=id===10124?'get_live_building_diagnostics':'get_live_facility_status';result.facilities.push((await q(tool,{building_id:id})).data);}
await writeFile('artifacts/verification/cultural-growth-current.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({city:result.city,unemployment:result.audit.unemployment_percent,office:result.audit.office_native,facilities:result.facilities.map(b=>({id:b.building_id,prefab:b.prefab,flags:b.flags,problems:b.problems,status:b.status,office_score:b.native_office_service_score}))}));
