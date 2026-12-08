import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('south-ridge-metro-m6-southgate-garden-link');
const b=(await q('get_buildings',{min_x:-550,min_z:-1830,max_x:-450,max_z:-1740,limit:50})).data.items.find(x=>x.building_id===26532);
if(!b||!b.flags.includes('Active'))throw new Error('New metro not active');const end=b.network_nodes.filter(n=>n.prefab==='Metro Station Track').sort((a,b)=>a.position.x-b.position.x)[0];
await f.network('southgate_east_curve',{prefab:'Metro Track',start_x:-2368,start_z:-1628,start_node:24800,end_x:-1500,end_z:-1700,control_x:-1900,control_z:-1628},{live:true,budget:7000000});
await f.network('south_ridge_station_curve',{prefab:'Metro Track',start_x:-1500,start_z:-1700,end_x:end.position.x,end_z:end.position.z,end_node:end.node_id,control_x:-1100,control_z:-1772},{live:true,budget:7000000});
const line=await f.mutate('start','create_live_metro_line',{name:'M6 南岭花园线',station_id:30675});await f.mutate('south_ridge','add_live_metro_stop',{line_id:line.line_id,station_id:26532});console.log(JSON.stringify(await f.mutate('close','finish_live_metro_line',{line_id:line.line_id})));await f.finish();
