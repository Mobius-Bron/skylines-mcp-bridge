import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('southgate-metro-curved-tunnels-and-line');
const b=(await q('get_buildings',{min_x:-2500,min_z:-1680,max_x:-2380,max_z:-1560,limit:100})).data.items.find(x=>x.building_id===30675);if(!b)throw new Error('Southgate station missing');
const end=b.network_nodes.filter(x=>x.prefab==='Metro Station Track').sort((a,b)=>a.position.x-b.position.x)[0];if(!end)throw new Error('Southgate platform missing');
const first=await f.network('university_west_curve',{prefab:'Metro Track',start_x:-2432,start_z:-92,start_node:17875,end_x:-2700,end_z:-900,end_elevation:-24,control_x:-2700,control_z:-92},{live:true,budget:7000000});
await f.network('southgate_station_curve',{prefab:'Metro Track',start_x:-2700,start_z:-900,start_node:first.details.last_node,end_x:end.position.x,end_z:end.position.z,end_node:end.node_id,control_x:-2700,control_z:end.position.z},{live:true,budget:7000000});
const line=await f.mutate('start','create_live_metro_line',{name:'M3 南门大学线',station_id:9015});
await f.mutate('southgate','add_live_metro_stop',{line_id:line.line_id,station_id:30675});
console.log(JSON.stringify(await f.mutate('close','finish_live_metro_line',{line_id:line.line_id})));await f.finish();
