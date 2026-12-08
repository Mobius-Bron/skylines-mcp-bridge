import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';import{queryGame}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const flow=await Workflow.open('first-cross-river-metro-physical-track');
const east=await flow.network('east_descent',{prefab:'Metro Track',start_x:176,start_z:536,start_node:2093,end_x:400,end_z:300,end_elevation:-24},{live:true,budget:4000000});
const river=await flow.network('river_tunnel',{prefab:'Metro Track',start_x:400,start_z:300,start_node:east.details.last_node,start_elevation:-24,end_x:-100,end_z:0,end_elevation:-12},{live:true,budget:5000000});
await flow.network('south_ascent',{prefab:'Metro Track',start_x:-100,start_z:0,start_node:river.details.last_node,start_elevation:-12,end_x:-256,end_z:-528,end_node:24853},{live:true,budget:5000000});
const g=new Map();for(const s of(await surveyNetworks()).data.items.filter(s=>s.prefab==='Metro Track'||s.prefab==='Metro Station Track'))for(const[a,b]of[[s.start_node,s.end_node],[s.end_node,s.start_node]]){if(!g.has(a))g.set(a,new Set());g.get(a).add(b);}
const q=[2093],seen=new Set(q);while(q.length)for(const n of g.get(q.shift())??[])if(!seen.has(n)){seen.add(n);q.push(n);}if(!seen.has(24853))throw new Error('Physical metro station connection missing');
await writeFile(new URL('../artifacts/verification/first-metro-track-topology.json',import.meta.url),JSON.stringify({at:new Date().toISOString(),connected:true,east_station_node:2093,south_station_node:24853,session:flow.record.session_id},null,2));
await flow.finish();console.log(JSON.stringify({physical_metro_path_verified:true}));
