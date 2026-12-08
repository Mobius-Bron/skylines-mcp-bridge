import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('east-railway-real-tracks-and-metro-link');
const b=(await q('get_buildings',{min_x:1300,min_z:350,max_x:1470,max_z:850,limit:200})).data.items;
const station=b.find(x=>x.building_id===36334),metro=b.find(x=>x.building_id===8476);if(!station||!metro)throw new Error('Real station readback missing');
const railNodes=station.network_nodes.filter(x=>/Train Station Track/.test(x.prefab)).sort((a,b)=>a.position.z-b.position.z);
const metroNodes=metro.network_nodes.filter(x=>x.prefab==='Metro Station Track').sort((a,b)=>a.position.z-b.position.z);
console.log(JSON.stringify({railNodes,metroNodes}));if(railNodes.length!==2||metroNodes.length!==2)throw new Error('Platform track endpoint layout unexpected');
const south=railNodes[0],north=railNodes[1];
await f.network('north_station_branch',{prefab:'Train Track',start_x:north.position.x,start_z:north.position.z,start_node:north.node_id,end_x:1511.475,end_z:851.2113,end_node:20344},{live:true,budget:1000000});
await f.network('south_station_branch',{prefab:'Train Track',start_x:south.position.x,start_z:south.position.z,start_node:south.node_id,end_x:1649.585,end_z:258.358,end_node:23254},{live:true,budget:1500000});
const m=metroNodes[0];
const first=await f.network('old_town_eastern_tunnel',{prefab:'Metro Track',start_x:176,start_z:536,start_node:2093,end_x:900,end_z:450,end_elevation:-12,control_x:600,control_z:536},{live:true,budget:6000000});
await f.network('station_square_tunnel',{prefab:'Metro Track',start_x:900,start_z:450,start_node:first.details.last_node,end_x:m.position.x,end_z:m.position.z,end_node:m.node_id,control_x:m.position.x,control_z:450},{live:true,budget:5000000});
const line=await f.mutate('metro_start','create_live_metro_line',{name:'M4 东站门户线',station_id:46946});
await f.mutate('east_metro_stop','add_live_metro_stop',{line_id:line.line_id,station_id:8476});console.log(JSON.stringify(await f.mutate('metro_close','finish_live_metro_line',{line_id:line.line_id})));
const nets=(await surveyNetworks()).data.items.filter(x=>/Train.*Track/.test(x.prefab));
const graph=new Map();for(const s of nets)for(const[a,b]of[[s.start_node,s.end_node],[s.end_node,s.start_node]]){if(!graph.has(a))graph.set(a,new Set());graph.get(a).add(b);}
const queue=[north.node_id],seen=new Set(queue);while(queue.length)for(const n of graph.get(queue.shift())??[])if(!seen.has(n)){seen.add(n);queue.push(n);}if(!seen.has(20344)||!seen.has(23254))throw new Error('Rail physical linkage failed');
await writeFile('artifacts/verification/east-railway-link-topology.json',JSON.stringify({at:new Date().toISOString(),connected_to_both_original_rail_nodes:true,north_node:20344,south_node:23254,station_id:36334,note:'Physical topology verified; native intercity dispatch and actual passengers still require simulation.'},null,2));await f.finish();
