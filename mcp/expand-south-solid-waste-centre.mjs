import{Workflow}from'./workflow.mjs';
const flow=await Workflow.open('south-solid-waste-reserve');
await flow.network('access',{prefab:'Small 4 Lane Road',start_x:-1660,start_z:-1240,end_x:-1900,end_z:-1240},{live:true});
await flow.network('water',{prefab:'Water Pipe',start_x:-1660,start_z:-1240,end_x:-1900,end_z:-1240},{live:true});
await flow.network('power_west',{prefab:'Power Line',start_x:-1720,start_z:-1280,start_node:6718,end_x:-1780,end_z:-1280},{live:true});
await flow.network('power_north',{prefab:'Power Line',start_x:-1780,start_z:-1280,end_x:-1780,end_z:-1200},{live:true});
await flow.building('north_landfill',{prefab:'Landfill Site',x:-1840,z:-1216,angle:180},{live:true,budget:400000});
// The previous two sites overlap an original map boulder. Extend into clear land;
// leave the protected scenery and the rejected requests intact.
await flow.network('access_extension',{prefab:'Small 4 Lane Road',start_x:-1900,start_z:-1240,end_x:-1980,end_z:-1240},{live:true});
await flow.network('water_extension',{prefab:'Water Pipe',start_x:-1900,start_z:-1240,end_x:-1980,end_z:-1240},{live:true});
await flow.network('power_extension',{prefab:'Power Line',start_x:-1780,start_z:-1280,end_x:-1870,end_z:-1260},{live:true});
await flow.building('south_landfill_clear',{prefab:'Landfill Site',x:-1920,z:-1264,angle:0},{live:true,budget:400000});
await flow.finish();
