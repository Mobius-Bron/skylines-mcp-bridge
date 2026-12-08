import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('east-square-last-metre-power-connections');
await f.network('metro_terminal',{prefab:'Power Line',start_x:1300,start_z:740,end_x:1324,end_z:716},{live:true});
await f.network('park_terminal_clear_junction',{prefab:'Power Line',start_x:1240,start_z:740,end_x:1200,end_z:724},{live:true});
const ns=(await q('get_network_nodes',{min_x:1479,min_z:419,max_x:1481,max_z:901,filter:'Power Line',limit:100})).data.items;
const n=ns.sort((a,b)=>Math.abs(a.position.z-500)-Math.abs(b.position.z-500))[0];if(!n)throw new Error('Station grid node missing');
await f.network('train_station_terminal',{prefab:'Power Line',start_x:n.position.x,start_z:n.position.z,start_node:n.node_id,end_x:1436,end_z:500},{live:true});
await f.finish();
