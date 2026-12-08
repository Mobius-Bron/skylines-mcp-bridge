import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('death-wave-emergency-budgets-and-service-recovery');
for(const service of['Electricity','HealthCare'])for(const night of[false,true])await f.mutate(service+'_'+night,'set_service_budget',{service,budget:150,night});
const ui=(await q('get_ui_state')).data;if(ui.modal_input||ui.forced_paused)throw new Error('Preserve unrelated modal UI');
await f.mutate('run_recovery','set_simulation',{paused:false,speed:3});
await f.finish();
for(const building_id of[35956,45992,16579,34785,26167,34085,23242]){const s=(await q('get_live_facility_status',{building_id})).data;console.log(JSON.stringify({building_id,flags:s.flags,problems:s.problems,status:s.status,vehicles:s.own_vehicles.length}));}
