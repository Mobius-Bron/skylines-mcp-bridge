import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('east-research-metro-curves-and-m5');
const b=(await q('get_buildings',{min_x:2410,min_z:50,max_x:2510,max_z:190,limit:50})).data.items.find(x=>x.building_id===27747);
const end=b.network_nodes.find(n=>n.prefab==='Metro Station Track'&&n.node_id===25372);if(!end||!b.flags.includes('Active'))throw new Error('Research platform inactive or missing');
await f.network('east_gateway_north_curve',{prefab:'Metro Track',start_x:1332,start_z:772,start_node:25763,end_x:1900,end_z:900,control_x:1332,control_z:900},{live:true,budget:7000000});
await f.network('research_station_approach_curve',{prefab:'Metro Track',start_x:1900,start_z:900,end_x:end.position.x,end_z:end.position.z,end_node:end.node_id,control_x:end.position.x,control_z:900},{live:true,budget:7000000});
const line=await f.mutate('start','create_live_metro_line',{name:'M5 东港智造线',station_id:8476});
await f.mutate('research','add_live_metro_stop',{line_id:line.line_id,station_id:27747});console.log(JSON.stringify(await f.mutate('close','finish_live_metro_line',{line_id:line.line_id})));await f.finish();
