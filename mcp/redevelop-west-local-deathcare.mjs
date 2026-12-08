import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('west-university-targeted-deathcare-renewal');
const before=(await q('get_city_summary')).data;const ui=(await q('get_ui_state')).data;if(ui.modal_input||ui.forced_paused)throw new Error('Unexpected modal');
await f.mutate('pause_for_targeted_redevelopment','set_simulation',{paused:true,speed:3});
for(const[label,ids,x,z]of[['east',[33278,42563],-2040,-344],['west',[40261,41498,6897],-2296,-344]]){
for(const id of ids){const quote=await f.mutate('quote_'+id,'preview_live_building_removal',{building_id:id});if(!['Residential','Commercial'].includes(quote.service))throw new Error('Unexpected service '+quote.service);console.log(JSON.stringify({id,quote}));await f.mutate('clear_'+id,'remove_live_building',{quote_id:quote.quote_id,allow_occupied:true,allow_service_or_original:false});}
await f.building(label+'_crematory',{prefab:'Crematory',x,z,angle:0},{live:true,budget:2500000});}
if(!before.paused)await f.mutate('resume_same_city','set_simulation',{paused:false,speed:3});await f.finish();
