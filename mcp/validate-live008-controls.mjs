import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('live008-native-controls-and-placement-validation'),report={at:new Date().toISOString(),session:f.record.session_id};
report.capabilities=await q('get_live_capabilities');if(report.capabilities.meta.bridge_version!=='0.8.0-live'||report.capabilities.data.process_id!==62352)throw new Error('Companion or process changed unexpectedly');
await f.mutate('restore_guard','set_live_milestone_guard',{enabled:true,resume_speed:3});
try{
 report.disabled=await f.mutate('solar_off_test','set_live_facility_enabled',{building_id:31798,enabled:false});
 report.off_status=(await q('get_live_facility_status',{building_id:31798})).data;if(report.off_status.production_rate!==0||report.off_status.power?.current_mw!==0)throw new Error('Native off control did not stop production');
}finally{report.restored=await f.mutate('solar_restore','set_live_facility_enabled',{building_id:31798,enabled:true});}
report.on_status=(await q('get_live_facility_status',{building_id:31798})).data;if(report.on_status.production_rate!==100)throw new Error('Native production was not restored');
report.prefabs=[];for(const name of['Solar Power Plant','hospital_EU','Eldercare 01','Child Health Center 01','Water Treatment Plant']){
 try{report.prefabs.push((await q('get_live_prefab',{name})).data);}catch(e){report.prefabs.push({name,error:e.message});}
}
report.offshore_preview=await f.mutate('normal_water_turbine_preview','preview_live_building',{prefab:'Advanced Wind Turbine',x:-200,z:100,angle:0});
await writeFile('artifacts/verification/live008-controls-and-placement.json',JSON.stringify(report,null,2));await f.finish();
console.log(JSON.stringify({bridge:report.capabilities.meta.bridge_version,solar_off_mw:report.off_status.power.current_mw,solar_restored:report.restored,offshore_preview:report.offshore_preview,prefabs:report.prefabs.map(p=>({name:p.name,owned_content_available:p.owned_content_available,unlocked:p.unlocked,placement:p.placement,raw_cost:p.construction_cost_raw,width:p.width,length:p.length,provider:p.provider_fields_native_units?Object.fromEntries(Object.entries(p.provider_fields_native_units).filter(([k])=>/Accum|Radius|maintenance|patient|Capacity/i.test(k))):undefined,error:p.error}))}));
