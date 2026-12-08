import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('north-bay-water-reserve-and-fourth-sewage-outlet');
await f.building('tower7',{prefab:'Water Tower',x:-1780,z:80,angle:0},{live:true,budget:350000});
await f.network('tower_pipe',{prefab:'Water Pipe',start_x:-1880,start_z:0,end_x:-1780,end_z:80},{live:true});
const ns=(await q('get_network_nodes',{min_x:-1920,min_z:-25,max_x:-1640,max_z:-15,filter:'Power Line',limit:100})).data.items;
const n=ns.sort((a,b)=>Math.abs(a.position.x+1798)-Math.abs(b.position.x+1798))[0];if(!n)throw new Error('New tower grid source missing');
await f.network('tower_power',{prefab:'Power Line',start_x:n.position.x,start_z:n.position.z,start_node:n.node_id,end_x:-1798,end_z:80},{live:true});
const a={prefab:'Water Outlet',x:-100,z:280,angle:270},p=await f.mutate('outlet_check','preview_live_building',a);console.log(JSON.stringify({outlet_preview:p}));
if(p.state==='preview_ready'&&p.details.production_rate===100){
 const built=await f.building('outlet4',a,{live:true,budget:250000});
 const b=(await q('get_buildings',{min_x:-130,min_z:250,max_x:-60,max_z:310,limit:100})).data.items.find(x=>x.building_id===built.details.building_id),node=b?.network_nodes.find(x=>x.prefab==='Water Pipe');if(!node)throw new Error('New outlet actual connection missing');
 await f.network('outlet_pipe',{prefab:'Water Pipe',start_x:-77.3,start_z:320,start_node:15421,end_x:node.position.x,end_z:node.position.z,end_node:node.node_id},{live:true});
 await f.network('outlet_power',{prefab:'Power Line',start_x:-50,start_z:320,end_x:-50,end_z:280},{live:true});
}await f.finish();
