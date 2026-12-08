import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const flow=await Workflow.open('windhill-industry-garbage-and-fire');
const nodes=(await queryGame('get_network_nodes',{min_x:-1025,min_z:-550,max_x:-1015,max_z:-260,filter:'Power Line',limit:100})).data.items;
const node=nodes.sort((a,b)=>Math.abs(a.position.z+380)-Math.abs(b.position.z+380))[0];if(!node)throw new Error('No existing power trunk node');
await flow.network('industrial_power',{prefab:'Power Line',start_x:node.position.x,start_z:node.position.z,start_node:node.node_id,end_x:-920,end_z:node.position.z},{live:true});
await flow.building('regional_landfill',{prefab:'Landfill Site',x:-856,z:-380,angle:270},{live:true,budget:400000});
await flow.building('industrial_fire',{prefab:'firehouse_EU',x:-20,z:-716,angle:180},{live:true,budget:1200000});
for(const[label,bounds]of[
 ['west_jobs',{min_x:-916,min_z:-480,max_x:-892,max_z:-300}],
 ['east_jobs',{min_x:-868,min_z:-480,max_x:-844,max_z:-300}],
 ['south_spine_west',{min_x:-1156,min_z:-868,max_x:-1132,max_z:-784}],
 ['south_spine_east',{min_x:-1108,min_z:-868,max_x:-1084,max_z:-784}],
]){const r=await flow.mutate(label,'paint_zones',{...bounds,zone:'Industrial'});console.log(JSON.stringify({label,changed_cells:r.changed_cells}));}
await flow.finish();
