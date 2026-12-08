import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const old=JSON.parse(await readFile('artifacts/landfill-campaign.json','utf8'));if(old.state==='active')throw new Error('Already active campaign');
const f=await Workflow.open('green-west-landfill-13365-native-emptying'),before=(await q('get_live_facility_status',{building_id:13365})).data;
if(before.prefab!=='Landfill Site'||before.waste.stored_units<=0)throw new Error('Unexpected landfill identity');
const result=await f.mutate('normal_emptying','set_live_landfill_emptying',{building_id:13365,emptying:true}),after=(await q('get_live_facility_status',{building_id:13365})).data;
await writeFile('artifacts/landfill-campaign.json',JSON.stringify({state:'active',session_id:f.record.session_id,building_id:13365,started_at:new Date().toISOString(),initial_units:before.waste.stored_units,previous_completed_campaign:old,mechanism:'Real native garbage trucks; do not directly clear buffers.'},null,2));
await writeFile('artifacts/verification/west-landfill-13365-emptying-start.json',JSON.stringify({before,result,after},null,2));await f.finish();console.log(JSON.stringify({id:13365,initial:before.waste.stored_units,after:after.waste.stored_units,emptying:after.waste.emptying}));

