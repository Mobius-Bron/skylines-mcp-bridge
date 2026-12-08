import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('east-station-employment-and-major-services');
const zs=[400,200,0,-200];
await f.network('west_north_link',{prefab:'Basic Road',start_x:960,start_z:636,end_x:960,end_z:400},{live:true});
for(const x of[960,1360])for(let i=0;i<3;i++)await f.network('outer_'+x+'_'+i,{prefab:'Basic Road',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});
for(const z of zs)for(const[start_x,end_x]of[[960,1160],[1160,1360]])await f.network('cross_'+z+'_'+start_x,{prefab:'Basic Road',start_x,start_z:z,end_x,end_z:z},{live:true});
for(let i=0;i<3;i++)await f.network('middle_'+i,{prefab:'Basic Road',start_x:1160,start_z:zs[i],end_x:1160,end_z:zs[i+1]},{live:true});
await f.network('water_west_link',{prefab:'Water Pipe',start_x:960,start_z:636,end_x:960,end_z:400},{live:true});
for(const x of[960,1360])for(let i=0;i<3;i++)await f.network('water_outer_'+x+'_'+i,{prefab:'Water Pipe',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});
for(const z of zs)for(const[start_x,end_x]of[[960,1160],[1160,1360]])await f.network('water_cross_'+z+'_'+start_x,{prefab:'Water Pipe',start_x,start_z:z,end_x,end_z:z},{live:true});
for(let i=0;i<3;i++)await f.network('water_middle_'+i,{prefab:'Water Pipe',start_x:1160,start_z:zs[i],end_x:1160,end_z:zs[i+1]},{live:true});
await f.network('east_grid',{prefab:'Power Line',start_x:1480,start_z:420,end_x:1480,end_z:-320},{live:true});
await f.network('south_grid',{prefab:'Power Line',start_x:1480,start_z:-320,end_x:900,end_z:-320},{live:true});
await f.network('west_grid',{prefab:'Power Line',start_x:900,start_z:-320,end_x:900,end_z:400},{live:true});
for(const[label,prefab,x,z,budget]of[['major_fire','Fire_Station_EU',1040,-224,6000000],['police_headquarters','Police Headquarters EU',1240,-224,6000000]]){
 const a={prefab,x,z,angle:0};const p=await f.mutate(label+'_check','preview_live_building',a);console.log(JSON.stringify({label,p}));if(p.state==='preview_ready')await f.building(label,a,{live:true,budget});
}
for(const x of[1060,1260])for(const[start_z,end_z]of[[384,216],[184,16],[-16,-184]])await f.network('walk_'+x+'_'+start_z,{prefab:'Pedestrian Pavement',start_x:x,start_z,end_x:x,end_z},{live:true});
for(const[label,a]of[['station_retail',{min_x:972,min_z:600,max_x:1348,max_z:624,zone:'CommercialHigh'}],['offices',{min_x:924,min_z:-236,max_x:1396,max_z:592,zone:'Office'}]]){const r=await f.mutate(label,'paint_zones',a);console.log(JSON.stringify({label,changed_cells:r.changed_cells}));}
await f.finish();console.log(JSON.stringify({city:(await q('get_city_summary')).data}));
