import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('distributed-garbage-processing-east-and-south');
for(const[label,x,z,angle]of[['east_factory_waste',2400,-424,0],['southgate_waste',-2184,-2360,270]])await f.building(label,{prefab:'Combustion Plant',x,z,angle},{live:true,budget:3000000});
await f.building('south_connector_landfill_reserve',{prefab:'Landfill Site',x:-1400,z:-1824,angle:0},{live:true,budget:400000});await f.finish();
