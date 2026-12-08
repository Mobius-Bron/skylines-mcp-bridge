import{Workflow}from'./workflow.mjs';import{surveyNetworks,surveyBuildings}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const flow=await Workflow.open('linlan-grade-separated-interchange');
const before=(await surveyBuildings()).data.items;
const north=await flow.network('north_approach',{prefab:'Medium Road',start_x:-1600,start_z:-640,start_node:357,end_x:-1540,end_z:-720,start_elevation:0,end_elevation:12},{live:true,budget:300000});
const northId=north.details.last_node;
const bridge=await flow.network('overpass',{prefab:'Medium Road',start_x:-1540,start_z:-720,start_node:northId,end_x:-1540,end_z:-880,start_elevation:12,end_elevation:12},{live:true,budget:500000});
const southId=bridge.details.last_node;
await flow.network('south_approach',{prefab:'Medium Road',start_x:-1540,start_z:-880,start_node:southId,end_x:-1420,end_z:-940,start_elevation:12,end_elevation:0},{live:true,budget:300000});
for(const[label,args]of[
 ['westbound_exit_clear',{prefab:'HighwayRamp',start_x:-1451.254,start_z:-795.8979,start_node:23614,end_x:-1540,end_z:-720,end_node:northId,start_elevation:0,end_elevation:12,control_x:-1500,control_z:-720}],
 ['westbound_entry',{prefab:'HighwayRamp',start_x:-1600,start_z:-640,start_node:357,end_x:-1704.342,end_z:-779.0222,end_node:21258,start_elevation:0,end_elevation:0,control_x:-1640,control_z:-760}],
 ['eastbound_exit_long',{prefab:'HighwayRamp',start_x:-1703.393,start_z:-807.22,start_node:7206,end_x:-1540,end_z:-880,end_node:southId,start_elevation:0,end_elevation:12,control_x:-1620,control_z:-900}],
 ['eastbound_entry',{prefab:'HighwayRamp',start_x:-1540,start_z:-880,start_node:southId,end_x:-1428.492,end_z:-835.1034,end_node:5230,start_elevation:12,end_elevation:0,control_x:-1490,control_z:-840}],
])await flow.network(label,args,{live:true,budget:200000});
const segments=(await surveyNetworks()).data.items;
function graph(list){const g=new Map(),edge=(a,b)=>{if(!g.has(a))g.set(a,new Set());g.get(a).add(b);};for(const s of list){if(s.prefab.startsWith('Highway')){if(s.flags.includes('Invert'))edge(s.end_node,s.start_node);else edge(s.start_node,s.end_node);}else{edge(s.start_node,s.end_node);edge(s.end_node,s.start_node);}}return g;}
function route(g,a,b){const q=[[a]],seen=new Set([a]);while(q.length){const p=q.shift(),last=p.at(-1);if(last===b)return p;for(const n of g.get(last)??[])if(!seen.has(n)){seen.add(n);q.push([...p,n]);}}return null;}
const motorway=graph(segments.filter(s=>s.prefab.startsWith('Highway')&&!s.prefab.startsWith('HighwayRamp')));
const full=graph(segments.filter(s=>s.prefab.startsWith('Highway')||s.prefab.includes('Road')));
const routes={west_through:route(motorway,28652,21258),east_through:route(motorway,7206,22537),west_exit:route(full,23614,357),west_entry:route(full,357,21258),east_exit:route(full,7206,357),east_entry:route(full,357,5230)};
for(const[name,p]of Object.entries(routes))if(!p)throw new Error('Directed interchange route missing: '+name);
const after=(await surveyBuildings()).data.items,ids=new Set(after.map(b=>b.building_id));
const report={at:new Date().toISOString(),session:flow.record.session_id,north_node:northId,south_node:southId,routes,building_comparison_scope:'Ramp completion stage; initial approach/overpass baseline was not persisted before the first rejected ramp.',removed_buildings:before.filter(b=>!ids.has(b.building_id)).map(b=>({id:b.building_id,prefab:b.prefab,position:b.position})),cost_raw:Object.values(flow.record.steps).filter(s=>s.operation?.result?.state==='built').reduce((sum,s)=>sum+Number(s.operation.result.actual_money_delta_raw),0)};
await writeFile(new URL('../artifacts/verification/linlan-interchange.json',import.meta.url),JSON.stringify(report,null,2));await flow.finish();console.log(JSON.stringify(report,null,2));
