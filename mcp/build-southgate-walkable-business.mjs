import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('southgate-walkable-business-quarter');
const xs=[-2160,-1960,-1760],zs=[-1800,-2000,-2200];
for(let i=0;i<3;i++)for(let j=0;j<2;j++)await f.network('h_'+i+'_'+j,{prefab:'Basic Road',start_x:xs[j],start_z:zs[i],end_x:xs[j+1],end_z:zs[i]},{live:true});
for(const x of xs.slice(1))for(let i=0;i<2;i++)await f.network('v_'+(-x)+'_'+i,{prefab:'Basic Road',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});
for(const z of zs)await f.network('water_row_'+(-z),{prefab:'Water Pipe',start_x:-2160,start_z:z,end_x:-1760,end_z:z},{live:true});
for(const x of[-2000,-1760])for(let i=0;i<2;i++)await f.network('water_col_'+(-x)+'_'+i,{prefab:'Water Pipe',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});
for(const x of[-2060,-1860])for(const[start_z,end_z]of[[-1816,-1984],[-2016,-2184]])await f.network('walk_'+(-x)+'_'+(-start_z),{prefab:'Pedestrian Pavement',start_x:x,start_z,end_x:x,end_z},{live:true});
for(const[label,a]of[
 ['shops',{min_x:-2148,min_z:-1836,max_x:-1772,max_z:-1812,zone:'CommercialHigh'}],
 ['jobs',{min_x:-2196,min_z:-2236,max_x:-1724,max_z:-1844,zone:'Office'}],
]){const r=await f.mutate(label,'paint_zones',a);console.log(JSON.stringify({label,changed_cells:r.changed_cells}));}
await f.finish();
