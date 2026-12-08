import{queryGame as q}from'./bridge-client.mjs';import{Workflow}from'./workflow.mjs';
const ui=(await q('get_ui_state')).data;if(ui.modal_input||ui.forced_paused)throw new Error('Unexpected modal; preserve current UI');
const f=await Workflow.open('east-square-operation-and-southgate-deathcare');
await f.mutate('continue_authorized_operations','set_simulation',{paused:false,speed:3});
for(const building_id of[3082,31917]){const d=(await q('get_live_facility_status',{building_id})).data;console.log(JSON.stringify({building_id,status:d.status,vehicles:d.own_vehicles.length}));}
console.log(JSON.stringify({crematorium:(await q('get_live_prefab',{name:'Crematory'})).data}));
await f.building('southgate_crematorium',{prefab:'Crematory',x:-2500,z:-1576,angle:180},{live:true,budget:2500000});
await f.finish();
