import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('southgate-west-curved-walkable-edge');const zs=[-1600,-1800,-2000,-2200];
for(const z of zs)await f.network('curved_street_'+(-z),{prefab:'Basic Road',start_x:-2560,start_z:z,end_x:-2760,end_z:z,control_x:-2660,control_z:z-60},{live:true});
for(let i=0;i<3;i++)await f.network('west_street_'+i,{prefab:'Basic Road',start_x:-2760,start_z:zs[i],end_x:-2760,end_z:zs[i+1]},{live:true});
for(const z of zs)await f.network('water_row_'+(-z),{prefab:'Water Pipe',start_x:-2620,start_z:z,end_x:-2760,end_z:z},{live:true});
for(let i=0;i<3;i++)await f.network('west_water_'+i,{prefab:'Water Pipe',start_x:-2760,start_z:zs[i],end_x:-2760,end_z:zs[i+1]},{live:true});
await f.network('power_link',{prefab:'Power Line',start_x:-2620,start_z:-1400,end_x:-2840,end_z:-1400},{live:true});
await f.network('west_power',{prefab:'Power Line',start_x:-2840,start_z:-1400,end_x:-2840,end_z:-2300},{live:true});
await f.building('primary',{prefab:'Elementary_School_EU',x:-2784,z:-2080,angle:90},{live:true,budget:1000000});
for(const[label,a]of[
 ['local_commerce',{min_x:-2750,min_z:-1740,max_x:-2570,max_z:-1612,zone:'CommercialLow'}],
 ['homes',{min_x:-2800,min_z:-2230,max_x:-2570,max_z:-1748,zone:'ResidentialHigh'}],
]){const r=await f.mutate(label,'paint_zones',a);console.log(JSON.stringify({label,changed_cells:r.changed_cells}));}
await f.finish();
