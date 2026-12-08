import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('retire-old-core-and-south-coal-after-solar');
for(const building_id of[28402,33616,31798]){const b=(await q('get_live_facility_status',{building_id})).data;if(!b.flags.includes('Active')||b.problems!=='None')throw new Error('Clean replacement generation not fully active');}
const before=(await q('get_city_services')).data;
// Deduct both coal plants and the full measured daylight-to-night solar variation.
if(before.electricity_capacity-80000-144000<before.electricity_consumption*1.2)throw new Error('Keep old generation until conservative replacement headroom is sufficient');
const removed=[];for(const building_id of[1984,13419]){const p=await f.mutate('quote_'+building_id,'preview_live_building_removal',{building_id});if(p.prefab!=='Coal Power Plant')throw new Error('Original old coal target changed');removed.push(await f.mutate('retire_'+building_id,'remove_live_building',{quote_id:p.quote_id,allow_occupied:false,allow_service_or_original:true}));}
await writeFile('artifacts/verification/coal-retirement-after-solar.json',JSON.stringify({at:new Date().toISOString(),services_before:before,removed,measured_solar_no_sun_mw_at_budget150:141,replacement_solar_plants:[28402,33616,31798],retained_fuel_backup:[14496,18051,20154]},null,2));await f.finish();console.log(JSON.stringify({removed}));
