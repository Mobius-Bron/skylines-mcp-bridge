import{queryGame as q}from'./bridge-client.mjs';import{Workflow}from'./workflow.mjs';
for(const building_id of[1984,13419,14496,30652,19100,24209,23450,6128]){const d=(await q('get_live_facility_status',{building_id})).data;console.log(JSON.stringify({building_id,flags:d.flags,problems:d.problems,status:d.status,vehicles:d.own_vehicles.length}));}
const f=await Workflow.open('power-headroom-budget-and-water-wind-survey');
for(const night of[false,true])await f.mutate('power_budget_'+night,'set_service_budget',{service:'Electricity',budget:125,night});
for(const[label,x,z]of[['water_a',-200,100],['water_b',-300,200],['water_c',-100,0]]){let p;try{p=await f.mutate(label,'preview_live_building',{prefab:'Advanced Wind Turbine',x,z,angle:0});console.log(JSON.stringify({label,p}));}catch(e){console.log(JSON.stringify({label,error:e.message}));}}
await f.finish();
