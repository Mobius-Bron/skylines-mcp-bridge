import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('first-treatment-pair-real-water-power-connections');
for(const[label,id,source]of[['east',41413,[160,300]],['west',12717,[-172.8063,-198.4058]]]){
 const b=(await q('get_buildings',{min_x:label==='east'?0:-200,min_z:label==='east'?100:-300,max_x:label==='east'?200:0,max_z:label==='east'?300:-100,limit:100})).data.items.find(b=>b.building_id===id);
 const node=b?.network_nodes.find(n=>n.prefab==='Water Pipe');if(!node)throw new Error('Actual facility water node required');
 await f.network(label+'_pipe',{prefab:'Water Pipe',start_x:source[0],start_z:source[1],end_x:node.position.x,end_z:node.position.z,end_node:node.node_id},{live:true});
 const rad=b.angle*Math.PI/180,end={x:b.position.x-Math.sin(rad)*50,z:b.position.z+Math.cos(rad)*50};
 const root=label==='east'?[192,240]:[-360,-284];
 await f.network(label+'_electricity',{prefab:'Power Line',start_x:root[0],start_z:root[1],end_x:end.x,end_z:end.z},{live:true});f.record[label]={building:id,node:node.node_id,power_end:end};
}
await f.finish();console.log(JSON.stringify({east:f.record.east,west:f.record.west}));
