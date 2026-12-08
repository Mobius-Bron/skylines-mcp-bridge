import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('university-station-mixed-walkable-neighborhood');
const xs=[-2160,-2360,-2560],zs=[-320,-520,-720];
for(const[x,start_node]of[[-2160,8937],[-2560,9494]])await f.network('campus_bound_link_'+(-x),{prefab:'Basic Road',start_x:x,start_z:-120,start_node,end_x:x,end_z:-320},{live:true});
for(let i=0;i<3;i++)for(let j=0;j<2;j++){
 await f.network('h_'+i+'_'+j,{prefab:'Basic Road',start_x:xs[j],start_z:zs[i],end_x:xs[j+1],end_z:zs[i]},{live:true});
 await f.network('v_'+i+'_'+j,{prefab:'Basic Road',start_x:xs[i],start_z:zs[j],end_x:xs[i],end_z:zs[j+1]},{live:true});
}
await f.network('water_in',{prefab:'Water Pipe',start_x:-2560,start_z:-120,end_x:-2560,end_z:-320},{live:true});
for(let i=0;i<3;i++)await f.network('water_row_'+i,{prefab:'Water Pipe',start_x:-2160,start_z:zs[i],end_x:-2560,end_z:zs[i]},{live:true});
for(const[start_z,end_z]of[[-320,-520],[-520,-720]])await f.network('water_spine_'+(-start_z),{prefab:'Water Pipe',start_x:-2560,start_z,end_x:-2560,end_z},{live:true});
await f.network('power_south',{prefab:'Power Line',start_x:-2620,start_z:-280,end_x:-2620,end_z:-720},{live:true});
for(const[label,args]of[
 ['north_shops',{min_x:-2550,min_z:-355,max_x:-2170,max_z:-330,zone:'CommercialLow'}],
 ['centre_jobs',{min_x:-2395,min_z:-705,max_x:-2370,max_z:-535,zone:'Office'}],
 ['homes_nw',{min_x:-2550,min_z:-505,max_x:-2370,max_z:-365,zone:'ResidentialHigh'}],
 ['homes_ne',{min_x:-2350,min_z:-505,max_x:-2170,max_z:-365,zone:'ResidentialHigh'}],
 ['homes_sw',{min_x:-2550,min_z:-710,max_x:-2405,max_z:-535,zone:'ResidentialHigh'}],
 ['homes_se',{min_x:-2350,min_z:-710,max_x:-2170,max_z:-535,zone:'ResidentialHigh'}],
])console.log(JSON.stringify({label,result:await f.mutate(label,'paint_zones',args)}));
// Reserved block interiors connect opposite road sidewalks without carrying cars.
for(const[label,args]of[
 ['west_shortcut',{start_x:-2460,start_z:-336,end_x:-2460,end_z:-504}],
 ['east_shortcut',{start_x:-2300,start_z:-336,end_x:-2300,end_z:-504}],
 ['campus_shortcut',{start_x:-2420,start_z:-136,end_x:-2420,end_z:-304}],
]){try{const a={prefab:'Pedestrian Pavement',...args};const p=await f.mutate(label+'_check','preview_live_network',a);if(p.state==='preview_ready')await f.network(label,a,{live:true});else console.log(JSON.stringify({label,preview:p}));}catch(e){console.log(JSON.stringify({label,error:e.message}));}}
await f.finish();console.log(JSON.stringify({city:(await q('get_city_summary')).data}));
