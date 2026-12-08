import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('south-skilled-jobs-park-safe-power-and-metro-terminal');
await f.network('metro_east_close_terminal',{prefab:'Power Line',start_x:2840,start_z:-1100,end_x:2800,end_z:-1100},{live:true});
for(const[label,a,b]of[['east_bypass',[2840,-1780],[2840,-1840]],['south_of_park',[2840,-1840],[2640,-1840]],['west_return',[2640,-1840],[2656,-1780]]])await f.network(label,{prefab:'Power Line',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});
const nodes=(await q('get_network_nodes',{min_x:2690,min_z:-1842,max_x:2790,max_z:-1838,filter:'Power Line',limit:100})).data.items;const n=nodes.sort((a,b)=>Math.abs(a.position.x-2724)-Math.abs(b.position.x-2724))[0];if(!n)throw new Error('Park bypass node missing');
await f.network('garden_rear_close_terminal',{prefab:'Power Line',start_x:n.position.x,start_z:n.position.z,start_node:n.node_id,end_x:2724,end_z:-1810},{live:true});await f.finish();
