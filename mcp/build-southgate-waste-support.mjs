import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('southgate-local-waste-support');
await f.network('east_service_water',{prefab:'Water Pipe',start_x:-1660,start_z:-1240,end_x:-1660,end_z:-1600},{live:true});
await f.building('combustion',{prefab:'Combustion Plant',x:-1684,z:-1440,angle:90},{live:true,budget:3000000});
await f.finish();
