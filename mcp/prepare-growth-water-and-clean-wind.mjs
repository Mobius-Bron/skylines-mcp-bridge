import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('sixth-water-tower-and-offshore-wind');
await f.building('tower6',{prefab:'Water Tower',x:-2800,z:-80,angle:0},{live:true,budget:350000});
await f.network('water',{prefab:'Water Pipe',start_x:-2700,start_z:-80,start_node:26199,end_x:-2800,end_z:-80},{live:true});
await f.network('power_west',{prefab:'Power Line',start_x:-2620,start_z:-20,start_node:29565,end_x:-2782,end_z:-20},{live:true});
await f.network('power_drop',{prefab:'Power Line',start_x:-2782,start_z:-20,end_x:-2782,end_z:-80},{live:true});
for(const[label,x,z]of[['river_a',140,220],['river_b',240,200],['river_c',340,160]]){
 const a={prefab:'Advanced Wind Turbine',x,z,angle:0};let p;try{p=await f.mutate(label+'_check','preview_live_building',a);}catch(e){console.log(JSON.stringify({label,error:e.message}));continue;}
 console.log(JSON.stringify({label,preview:p}));
 // Construction is deferred until power-connection geometry is inspected.
}
await f.finish();
