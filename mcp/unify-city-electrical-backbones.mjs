import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const workflowName=process.argv[2]??'unify-city-electrical-transmission-backbones';
const f=await Workflow.open(workflowName);
async function readGraph(){const all=(await surveyNetworks()).data.items,s=all.filter(x=>x.prefab==='Power Line'),g=new Map(),nodes=new Map();for(const a of s){for(const k of['start','end'])nodes.set(a[k+'_node'],{id:a[k+'_node'],p:a[k]});for(const[a1,b]of[[a.start_node,a.end_node],[a.end_node,a.start_node]]){if(!g.has(a1))g.set(a1,new Set());g.get(a1).add(b);}}const reach=id=>{const queue=[id],seen=new Set([id]);while(queue.length)for(const n of g.get(queue.shift())??[])if(!seen.has(n)){seen.add(n);queue.push(n);}return seen;};const unseen=new Set(nodes.keys()),groups=[];while(unseen.size){const c=reach([...unseen][0]);groups.push(c);for(const id of c)unseen.delete(id);}return{all,nodes,reach,groups};}
const initial=await readGraph(),protectedIds=new Set(initial.all.filter(x=>/Road|Highway|Train.*Track|Metro.*Track/.test(x.prefab)).map(x=>x.segment_id));
const changes=[];let state=initial;
for(let round=0;round<10&&state.groups.length>1;round++){
 const main=state.reach(29565),pairs=[];for(const a of state.nodes.values())if(main.has(a.id))for(const b of state.nodes.values())if(!main.has(b.id)){const d=Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z);if(d>=8&&d<=1024)pairs.push({a,b,d});}pairs.sort((a,b)=>a.d-b.d);let connected=false;
 for(const{a,b,d}of pairs.slice(0,64)){
  const key='join_'+a.id+'_'+b.id,args={prefab:'Power Line',start_x:a.p.x,start_z:a.p.z,start_node:a.id,end_x:b.p.x,end_z:b.p.z,end_node:b.id};
  try{const p=await f.mutate(key+'_candidate','preview_live_network',args);if(p.state!=='preview_ready')continue;const built=await f.network(key,args,{live:true});changes.push({from:a.id,to:b.id,distance:d,cost_raw:built.cost_raw});connected=true;break;}catch(error){console.log(JSON.stringify({candidate:key,rejected:error.message}));}
 }
 if(!connected)throw new Error('Remaining components require an explicitly planned corridor');
 state=await readGraph();if([...protectedIds].some(id=>!state.all.some(x=>x.segment_id===id)))throw new Error('Existing road or rail changed; inspect before proceeding');
 console.log(JSON.stringify({remaining_components:state.groups.length}));
}
if(state.groups.length!==1)throw new Error('Electrical backbone remains partitioned');
await writeFile('artifacts/verification/'+(process.argv[2]?'unified-electrical-'+workflowName:'unified-electrical-backbones')+'.json',JSON.stringify({at:new Date().toISOString(),initial_components:initial.groups.length,final_components:state.groups.length,changes,existing_road_and_rail_ids_preserved:true},null,2));await f.finish();
