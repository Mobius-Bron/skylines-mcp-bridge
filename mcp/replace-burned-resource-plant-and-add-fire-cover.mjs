import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('windhill-incinerator-rebuild-and-fire-cover');
const before=(await q('get_live_facility_status',{building_id:19100})).data;if(before.prefab!=='Combustion Plant'||!before.flags.includes('BurnedDown'))throw new Error('Expected burned processing facility');f.record.prior_storage=before.waste;await f.persist();
const quote=await f.mutate('burned_site_quote','preview_live_building_removal',{building_id:19100});await f.mutate('clear_burned_site','remove_live_building',{quote_id:quote.quote_id,allow_occupied:false,allow_service_or_original:true});
await f.building('normal_replacement',{prefab:'Combustion Plant',x:-2320,z:-1264,angle:0},{live:true,budget:3000000});
await f.building('solar_resource_firehouse',{prefab:'firehouse_EU',x:-2520,z:-1216,angle:180},{live:true,budget:1200000});
f.record.note='Normal native bulldozer and paid replacement. The destroyed plant held 400000 waste units; demolition disposal is not counted as incineration.';await f.finish();

