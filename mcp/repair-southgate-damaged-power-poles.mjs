import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('southgate-power-loop-and-burned-pole-replacement');
await f.network('bottom_loop',{prefab:'Power Line',start_x:-2840,start_z:-2300,end_x:-2620,end_z:-2300},{live:true});
const nodes=(await q('get_network_nodes',{min_x:-2621,min_z:-2080,max_x:-2619,max_z:-1700,filter:'Power Line',limit:100})).data.items;
console.log(JSON.stringify({nodes}));
const damaged=nodes.filter(n=>n.position.z<-1800&&n.position.z>-2000);
if(damaged.length!==2||!damaged.every(n=>Math.abs(n.position.z+1848)<1||Math.abs(n.position.z+1944)<1))throw new Error('Original damaged-pole geometry changed; inspect before removing');
const ids=[...new Set(damaged.flatMap(n=>n.segments))],nets=(await surveyNetworks()).data.items;
const targets=ids.map(id=>nets.find(s=>s.segment_id===id));if(targets.some(s=>!s||s.prefab!=='Power Line'))throw new Error('Unexpected network in pole repair');
const outer=targets.flatMap(s=>[{id:s.start_node,p:s.start},{id:s.end_node,p:s.end}]).filter(n=>!damaged.some(d=>d.node_id===n.id));
const ends=[...new Map(outer.map(n=>[n.id,n])).values()].sort((a,b)=>b.p.z-a.p.z);if(ends.length!==2)throw new Error('Repair corridor does not have exactly two healthy endpoints');
// Both old endpoints must remain connected through the completed perimeter loop when the damaged span is removed.
const g=new Map();for(const s of nets.filter(s=>s.prefab==='Power Line'&&!ids.includes(s.segment_id)))for(const[a,b]of[[s.start_node,s.end_node],[s.end_node,s.start_node]]){if(!g.has(a))g.set(a,new Set());g.get(a).add(b);}
const queue=[ends[0].id],seen=new Set(queue);while(queue.length)for(const n of g.get(queue.shift())??[])if(!seen.has(n)){seen.add(n);queue.push(n);}if(!seen.has(ends[1].id))throw new Error('Replacement electrical loop did not preserve both endpoints');
for(const id of ids){const r=await f.mutate('quote_'+id,'get_live_removal_quote',{segment_id:id});await f.mutate('remove_'+id,'remove_live_network',{quote_id:r.quote_id,allow_highway_removal:false});}
await f.network('north_stub',{prefab:'Power Line',start_x:ends[0].p.x,start_z:ends[0].p.z,start_node:ends[0].id,end_x:-2620,end_z:-1792},{live:true});
await f.network('road_clear_span',{prefab:'Power Line',start_x:-2620,start_z:-1792,end_x:-2620,end_z:-1872},{live:true});
await f.network('south_rejoin',{prefab:'Power Line',start_x:-2620,start_z:-1872,end_x:ends[1].p.x,end_z:ends[1].p.z,end_node:ends[1].id},{live:true});
await writeFile('artifacts/verification/southgate-pole-repair.json',JSON.stringify({at:new Date().toISOString(),removed_segments:ids,old_damaged_nodes:damaged,perimeter_loop_verified_before_removal:true,healthy_endpoints:ends},null,2));await f.finish();
