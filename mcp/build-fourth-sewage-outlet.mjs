import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('fourth-sewage-outlet-valid-east-shore');
const a={prefab:'Water Outlet',x:20,z:260,angle:270};
const b=await f.building('outlet4',a,{live:true,budget:250000});
const actual=(await q('get_buildings',{min_x:-20,min_z:230,max_x:70,max_z:290,limit:100})).data.items.find(x=>x.building_id===b.details.building_id),n=actual?.network_nodes.find(x=>x.prefab==='Water Pipe');if(!n)throw new Error('Outlet actual water node missing');
await f.network('outlet_pipe',{prefab:'Water Pipe',start_x:-77.3,start_z:320,start_node:15421,end_x:n.position.x,end_z:n.position.z,end_node:n.node_id},{live:true});
await f.network('outlet_power',{prefab:'Power Line',start_x:-50,start_z:280,end_x:-10,end_z:260},{live:true});await f.finish();
