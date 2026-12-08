import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const depot=(await q('get_live_facility_status',{building_id:18340})).data,info=(await q('get_live_prefab',{name:'Bus Depot'})).data,line=(await q('get_live_line_paths',{line_id:178})).data;
await writeFile('artifacts/verification/bus18-depot-dispatch-review.json',JSON.stringify({at:new Date().toISOString(),depot,info,line},null,2));console.log(JSON.stringify({depot:{flags:depot.flags,problems:depot.problems,own:depot.own_vehicle_count,status:depot.status},info:{width:info.width,length:info.length,fields:Object.fromEntries(Object.entries(info.provider_fields_native_units).filter(([k])=>/vehicle|transport|count/i.test(k)))},line:line.line}));

