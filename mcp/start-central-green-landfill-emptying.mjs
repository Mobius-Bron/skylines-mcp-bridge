import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const old=JSON.parse(await readFile('artifacts/landfill-campaign.json','utf8'));if(old.state==='active')throw new Error('Existing landfill emptying campaign needs review');
const f=await Workflow.open('green-transition-central-landfill-48007-emptying');
const before=(await q('get_live_facility_status',{building_id:48007})).data;
const result=await f.mutate('native_emptying_real_trucks','set_live_landfill_emptying',{building_id:48007,emptying:true});
const after=(await q('get_live_facility_status',{building_id:48007})).data;
if(after.waste.stored_units!==before.waste.stored_units)throw new Error('Unexpected immediate stock change: inspect before claiming emptying');
await writeFile('artifacts/landfill-campaign.json',JSON.stringify({state:'active',session_id:f.record.session_id,building_id:48007,started_at:new Date().toISOString(),initial_units:before.waste.stored_units,previous_completed_campaign:old,mechanism:'Native emptying through real trucks; no direct buffer edits. Director does not yet auto-complete landfill campaigns.'},null,2));
await writeFile('artifacts/verification/green-central-landfill-emptying-start.json',JSON.stringify({before,result,after},null,2));await f.finish();console.log(JSON.stringify({id:48007,initial:before.waste.stored_units,after:after.waste.stored_units,emptying:after.waste.emptying}));
