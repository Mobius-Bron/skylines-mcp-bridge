import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { queryGame } from './bridge-client.mjs';
const bounds={min_x:-960,min_z:-960,max_x:960,max_z:960};
const [network,buildings,status,live] = await Promise.all([queryGame('get_networks',{...bounds,limit:1000}),queryGame('get_buildings',{...bounds,limit:500}),queryGame('get_game_status'),queryGame('get_live_capabilities')]);
assert.equal(network.data.truncated,false); assert.equal(buildings.data.truncated,false);
const roads=network.data.items.filter(item=>item.prefab.startsWith('Basic Road')||item.prefab==='Highway');
const pipes=network.data.items.filter(item=>item.prefab==='Water Pipe');
function graph(segments,directed=false){
  const graph=new Map(); const edge=(a,b)=>{if(!graph.has(a))graph.set(a,new Set());graph.get(a).add(b);};
  for(const s of segments){
    if(directed&&s.prefab==='Highway'){if(s.flags.includes('Invert'))edge(s.end_node,s.start_node);else edge(s.start_node,s.end_node);}
    else{edge(s.start_node,s.end_node);edge(s.end_node,s.start_node);}
  }
  return graph;
}
function path(graph,start,end){const queue=[[start]],seen=new Set([start]);while(queue.length){const route=queue.shift(),last=route.at(-1);if(last===end)return route;for(const next of graph.get(last)??[])if(!seen.has(next)){seen.add(next);queue.push([...route,next]);}}return null;}
const roadGraph=graph(roads,true), pipeGraph=graph(pipes);
const routes={north_to_south:path(roadGraph,98,13089),south_incoming_to_town:path(roadGraph,15307,13089),town_to_south_outgoing:path(roadGraph,13089,3668)};
for(const [name,route]of Object.entries(routes))assert.ok(route,name);
const towers=buildings.data.items.filter(item=>item.prefab==='Water Tower');
const outlet=buildings.data.items.find(item=>item.prefab==='Water Outlet');
assert.equal(towers.length,2); assert.ok(outlet);
const waterRoutes=towers.map(tower=>({tower_id:tower.building_id,path:path(pipeGraph,tower.network_node_id,outlet.network_node_id)}));
for(const route of waterRoutes)assert.ok(route.path,'Tower and sewer share real pipe nodes');
assert.equal(status.meta.session_id,live.meta.session_id);
const report={at:new Date().toISOString(),session:status.meta.session_id,process_id:live.data.process_id,roads:roads.length,bridge_segments:roads.filter(s=>s.prefab!=='Basic Road'&&s.prefab!=='Highway').map(s=>({id:s.segment_id,prefab:s.prefab})),routes,waterRoutes,note:'Permanent directed topology verified; observed vehicle traffic and actual utility buffers remain separate checks.'};
await writeFile(new URL('../artifacts/verification/two-bank-topology.json',import.meta.url),JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
