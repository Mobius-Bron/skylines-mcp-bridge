import{Workflow}from'./workflow.mjs';
const flow=await Workflow.open('western-water-reserve');
await flow.building('tower',{prefab:'Water Tower',x:-1740,z:-100,angle:0},{live:true,budget:350000});
await flow.network('water_link',{prefab:'Water Pipe',start_x:-1600,start_z:-160,end_x:-1740,end_z:-100},{live:true});
await flow.network('power_terminal',{prefab:'Power Line',start_x:-1660,start_z:-100,end_x:-1722,end_z:-100},{live:true});
await flow.finish();
