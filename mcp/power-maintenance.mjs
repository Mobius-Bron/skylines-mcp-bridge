import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';
import{queryGame as q}from'./bridge-client.mjs';
import{readFile}from'node:fs/promises';
const feeds=[
{id:43822,prefab:'Metro Entrance',x:2736,z:-1104,end_x:2760,end_z:-1076},
{id:27747,prefab:'Metro Entrance',x:2436,z:104,end_x:2460,end_z:104},
{id:16579,prefab:'Crematory',x:1236,z:-380,end_x:1252,end_z:-360},
{id:4802,prefab:'Water Tower',x:2240,z:840,end_x:2222,end_z:840},
{id:43778,prefab:'Water Tower',x:2160,z:840,end_x:2142,end_z:840},
{id:14659,prefab:'Water Tower',x:-800,z:-1640,end_x:-818,end_z:-1640},
{id:1786,prefab:'Water Tower',x:-720,z:-1640,end_x:-738,end_z:-1640}
];
export const knownCriticalFeedIds=feeds.map(f=>f.id);
async function allCriticalFeeds(session){let extra=[];try{const data=JSON.parse(await readFile(new URL('../artifacts/critical-power-feeds.json',import.meta.url),'utf8'));if(data.session_id===session)extra=data.feeds;}catch(error){if(error.code!=='ENOENT')throw error;}if(!Array.isArray(extra)||extra.some(f=>!Number.isInteger(f.id)||f.id<1||f.id>65535||typeof f.prefab!=='string'||['x','z','end_x','end_z'].some(k=>!Number.isFinite(f[k])||Math.abs(f[k])>8600)))throw new Error('Invalid registered critical power feeds');return [...new Map([...feeds,...extra].map(f=>[f.id,f])).values()];}
export async function getCriticalFeedIds(session){return(await allCriticalFeeds(session)).map(f=>f.id);}
function graph(all){const lines=all.filter(s=>s.prefab==='Power Line'),nodes=new Map(),edges=new Map();for(const s of lines){for(const k of['start','end'])nodes.set(s[k+'_node'],{id:s[k+'_node'],p:s[k]});for(const[a,b]of[[s.start_node,s.end_node],[s.end_node,s.start_node]]){if(!edges.has(a))edges.set(a,new Set());edges.get(a).add(b);}}const unseen=new Set(nodes.keys()),groups=[];while(unseen.size){const seen=new Set(),queue=[unseen.values().next().value];while(queue.length){const n=queue.shift();if(seen.has(n))continue;seen.add(n);unseen.delete(n);for(const x of edges.get(n)??[])if(!seen.has(x))queue.push(x);}groups.push(seen);}groups.sort((a,b)=>b.size-a.size);return{nodes,groups};}
export async function repairPowerGrid(name,{maxLinks=4,maxDistance=512,maxLinkCostRaw=100000,maxTotalCostRaw=300000}={}){
const f=await Workflow.open(name),before=(await surveyNetworks()).data.items,protectedIds=before.filter(s=>/Road|Highway|Train.*Track|Metro.*Track/.test(s.prefab)).map(s=>s.segment_id),initial=graph(before),links=[];let state=initial,total=0;
for(let round=0;round<maxLinks&&state.groups.length>1;round++){
const main=state.groups[0],pairs=[];for(const a of state.nodes.values())if(main.has(a.id))for(const b of state.nodes.values())if(!main.has(b.id)){const d=Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z);if(d>=8&&d<=maxDistance)pairs.push({a,b,d});}pairs.sort((a,b)=>a.d-b.d);let found=false;
for(const{a,b,d}of pairs.slice(0,64)){const key='link_'+round+'_'+a.id+'_'+b.id,args={prefab:'Power Line',start_x:a.p.x,start_z:a.p.z,start_node:a.id,end_x:b.p.x,end_z:b.p.z,end_node:b.id};let p;try{p=await f.mutate(key+'_candidate','preview_live_network',args);}catch{continue;}if(p.state!=='preview_ready'||p.cost_raw>maxLinkCostRaw||total+p.cost_raw>maxTotalCostRaw)continue;const built=await f.network(key,args,{live:true,budget:maxLinkCostRaw});total+=Number(built.actual_money_delta_raw);links.push({from:a.id,to:b.id,distance:d,cost_raw:built.cost_raw});found=true;break;}
if(!found)break;const after=(await surveyNetworks()).data.items;if(protectedIds.some(id=>!after.some(s=>s.segment_id===id)))throw new Error('Protected physical road or rail changed during power maintenance');state=graph(after);
}
const report={at:new Date().toISOString(),initial_components:initial.groups.length,final_components:state.groups.length,links,cost_display:total/100,connected:state.groups.length===1,protected_roads_and_tracks_preserved:true};f.record.report=report;await f.persist();if(!report.connected)throw new Error('No safe bounded power repair available: '+JSON.stringify(report));await f.finish();return report;
}
export async function repairCriticalFeeds(name,facilityIds){
if(!facilityIds.length)return{links:[],unsupported:[]};const session=(await q('get_game_status')).meta.session_id;const selected=(await allCriticalFeeds(session)).filter(f=>facilityIds.includes(f.id));if(!selected.length)return{links:[],unsupported:facilityIds};
const f=await Workflow.open(name),links=[],unresolved=[];let total=0;
const before=(await surveyNetworks()).data.items,protectedIds=before.filter(s=>/Road|Highway|Train.*Track|Metro.*Track/.test(s.prefab)).map(s=>s.segment_id);
for(const target of selected){
const status=(await q('get_live_facility_status',{building_id:target.id})).data;if(status.prefab!==target.prefab||!status.problems.includes('Electricity'))continue;
const at=(await q('get_buildings',{min_x:target.x-2,min_z:target.z-2,max_x:target.x+2,max_z:target.z+2,limit:20})).data.items.find(b=>b.building_id===target.id&&b.prefab===target.prefab);if(!at)throw new Error('Critical feed building identity changed');
const all=(await surveyNetworks()).data.items,state=graph(all);if([...state.nodes.values()].some(n=>Math.hypot(n.p.x-target.end_x,n.p.z-target.end_z)<.25)){unresolved.push({id:target.id,reason:'Existing terminal intact; inspect local conductivity'});continue;}
const candidates=[...state.nodes.values()].map(n=>({n,d:Math.hypot(n.p.x-target.end_x,n.p.z-target.end_z)})).filter(x=>x.d>=8&&x.d<=256).sort((a,b)=>a.d-b.d);let built=false;
for(const{n,d}of candidates.slice(0,24)){const args={prefab:'Power Line',start_x:n.p.x,start_z:n.p.z,start_node:n.id,end_x:target.end_x,end_z:target.end_z},key='feed_'+target.id+'_'+n.id;let p;try{p=await f.mutate(key+'_candidate','preview_live_network',args);}catch{continue;}if(p.state!=='preview_ready'||p.cost_raw>100000||total+p.cost_raw>300000)continue;const result=await f.network(key,args,{live:true,budget:100000});total+=Number(result.actual_money_delta_raw);links.push({building_id:target.id,source_node:n.id,distance:d,cost_raw:result.cost_raw});built=true;break;}
if(!built)unresolved.push({id:target.id,reason:'No safe bounded terminal repair'});
}
const after=(await surveyNetworks()).data.items;if(protectedIds.some(id=>!after.some(s=>s.segment_id===id)))throw new Error('Protected road or rail changed during terminal repair');
const report={at:new Date().toISOString(),links,unresolved,cost_display:total/100,protected_roads_and_tracks_preserved:true};f.record.report=report;await f.persist();await f.finish();return report;
}
