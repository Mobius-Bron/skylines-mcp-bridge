import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('station-growth-water-reserve');
await f.building('tower5',{prefab:'Water Tower',x:-2700,z:-80,angle:0},{live:true,budget:350000});
await f.network('tower5_pipe',{prefab:'Water Pipe',start_x:-2560,start_z:-120,start_node:7260,end_x:-2700,end_z:-80},{live:true});
await f.network('tower5_power',{prefab:'Power Line',start_x:-2620,start_z:-20,start_node:29565,end_x:-2682,end_z:-80},{live:true});
for(const[label,x,z]of[['shore_a',-60,400],['shore_b',-20,440],['shore_c',-100,320],['shore_d',20,400],['shore_e',-20,380]]){
 const a={prefab:'Water Outlet',x,z,angle:270};let p;try{p=await f.mutate(label+'_check','preview_live_building',a);}catch(e){console.log(JSON.stringify({label,error:e.message}));continue;}console.log(JSON.stringify({label,p}));
 if(p.state!=='preview_ready'||p.details.production_rate<100)continue;
 const b=await f.building(label,a,{live:true,budget:300000});
 const buildings=(await q('get_buildings',{min_x:x-70,min_z:z-70,max_x:x+70,max_z:z+70,limit:100})).data.items;
 const actual=buildings.find(v=>v.building_id===b.details.building_id);const node=actual.network_nodes.find(v=>v.prefab==='Water Pipe');if(!node)throw new Error('Real outlet connector not found');
 await f.network(label+'_pipe_direct_connector',{prefab:'Water Pipe',start_x:-77.3,start_z:360,start_node:26012,end_x:node.position.x,end_z:node.position.z,end_node:node.node_id},{live:true});
 await f.network(label+'_power',{prefab:'Power Line',start_x:-50,start_z:360,end_x:x+50,end_z:z},{live:true});break;
}
await f.finish();
