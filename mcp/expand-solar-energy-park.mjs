import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('solar-energy-park-three-plant-clean-supply');
await f.network('last_road_extension',{prefab:'Small 4 Lane Road',start_x:-2760,start_z:-1240,end_x:-2840,end_z:-1240},{live:true});
await f.network('west_solar_water',{prefab:'Water Pipe',start_x:-2600,start_z:-1240,start_node:17021,end_x:-2740,end_z:-1240},{live:true});
for(const[label,x]of[['solar2',-2440],['solar3',-2740]]){
 const b=await f.building(label,{prefab:'Solar Power Plant',x,z:-1264,angle:0},{live:true,budget:8000000});
 const nodes=(await q('get_network_nodes',{min_x:x-120,min_z:-1402,max_x:x+120,max_z:-1398,filter:'Power Line',limit:100})).data.items;
 const n=nodes.sort((a,c)=>Math.abs(a.position.x-b.details.position.x)-Math.abs(c.position.x-b.details.position.x))[0];if(!n)throw new Error('Solar grid source not found');
 await f.network(label+'_terminal',{prefab:'Power Line',start_x:n.position.x,start_z:n.position.z,start_node:n.node_id,end_x:b.details.position.x,end_z:-1360},{live:true});
}
await f.finish();
