import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks,surveyBuildings}from'./city-survey.mjs';import{readFile,writeFile}from'node:fs/promises';
const built=JSON.parse(await readFile('artifacts/verification/chengtai-civic-buildings-native-built.json','utf8')).facilities;
const f=await Workflow.open('chengtai-real-power-water-and-civic-commissioning');
const before=(await surveyNetworks()).data.items,protectedIds=before.filter(s=>/Road|Highway|Train.*Track|Metro.*Track/.test(s.prefab)).map(s=>s.segment_id);
const original=(await q('get_network_nodes',{min_x:-400,max_x:1100,min_z:-2040,max_z:-400,filter:'Power Line',limit:1000})).data.items.filter(n=>n.flags.includes('Electricity')&&!n.flags.includes('Untouchable'));
const candidates=original.map(n=>({n,d:Math.hypot(n.position.x-400,n.position.z+872)})).filter(c=>c.d>=8&&c.d<800).sort((a,b)=>a.d-b.d);
let main=false;for(const[i,c]of candidates.slice(0,16).entries()){const args={prefab:'Power Line',start_x:c.n.position.x,start_z:c.n.position.z,start_node:c.n.node_id,end_x:400,end_z:-872};const p=await f.mutate('main_candidate_'+i,'preview_live_network',args);if(p.state!=='preview_ready')continue;await f.network('main_source_'+i,args,{live:true,budget:300000});main=true;break;}if(!main)throw new Error('No normally clear energized main');
const perimeter=[
[400,-872,40,-872],[40,-872,40,-970],[40,-970,120,-970],[40,-970,40,-1160],[40,-1160,40,-1200],[40,-1200,40,-1280],[40,-1280,40,-1440],
[40,-1440,144,-1440],[144,-1440,280,-1440],[280,-1440,400,-1440],[400,-1440,486,-1440],
[400,-872,760,-1000],[760,-1000,760,-1160],[760,-1160,760,-1280],[760,-1280,760,-1440],[760,-1440,486,-1440]
];for(const[i,[start_x,start_z,end_x,end_z]]of perimeter.entries())await f.network('perimeter_'+i,{prefab:'Power Line',start_x,start_z,end_x,end_z},{live:true,budget:300000});
const publicInfos=new Map();for(const b of Object.values(built))if(!publicInfos.has(b.prefab))publicInfos.set(b.prefab,(await q('get_live_prefab',{name:b.prefab})).data);
function inOther(p,self){return Object.values(built).some(b=>{if(b.building_id===self.building_id)return false;const info=publicInfos.get(b.prefab),r=b.angle*Math.PI/180,dx=p.x-b.position.x,dz=p.z-b.position.z;return Math.abs(dx*Math.cos(r)+dz*Math.sin(r))<info.width*4+4&&Math.abs(dx*Math.sin(r)-dz*Math.cos(r))<info.length*4+4;});}
const feeds=[];for(const[role,b]of Object.entries(built)){
 const info=publicInfos.get(b.prefab),r=b.angle*Math.PI/180,axisX={x:Math.cos(r),z:Math.sin(r)},axisZ={x:Math.sin(r),z:-Math.cos(r)};
 const ends=[{x:b.position.x+axisZ.x*(info.length*4+14),z:b.position.z+axisZ.z*(info.length*4+14)},{x:b.position.x+axisX.x*(info.width*4+14),z:b.position.z+axisX.z*(info.width*4+14)},{x:b.position.x-axisX.x*(info.width*4+14),z:b.position.z-axisX.z*(info.width*4+14)}].filter(p=>!inOther(p,b));
 const poles=(await q('get_network_nodes',{min_x:0,max_x:820,min_z:-1500,max_z:-800,filter:'Power Line',limit:1000})).data.items;
 const options=ends.flatMap((end,ei)=>poles.map(n=>({n,end,ei,d:Math.hypot(n.position.x-end.x,n.position.z-end.z)}))).filter(c=>c.d>=8&&c.d<280).sort((a,b)=>a.d-b.d);
 let linked=false;for(const[i,c]of options.slice(0,24).entries()){const args={prefab:'Power Line',start_x:c.n.position.x,start_z:c.n.position.z,start_node:c.n.node_id,end_x:c.end.x,end_z:c.end.z};let p;try{p=await f.mutate(role+'_option_'+i,'preview_live_network',args);}catch(e){if(f.record.steps[role+'_option_'+i]?.operation?.state!=='failed')throw e;continue;}if(p.state!=='preview_ready')continue;await f.network(role+'_feed_'+i,args,{live:true,budget:100000});feeds.push({id:b.building_id,prefab:b.prefab,x:b.position.x,z:b.position.z,end_x:c.end.x,end_z:c.end.z});linked=true;break;}
 if(!linked)throw new Error('Inspect normal facility connection '+role);
}
const registry=JSON.parse(await readFile('artifacts/critical-power-feeds.json','utf8'));if(registry.session_id!==f.record.session_id)throw new Error('Registry belongs to another city');for(const feed of feeds){registry.feeds=registry.feeds.filter(x=>x.id!==feed.id);registry.feeds.push(feed);}registry.updated_at=new Date().toISOString();await writeFile('artifacts/critical-power-feeds.json',JSON.stringify(registry,null,2));
for(const[role,b]of Object.entries(built))await f.mutate('commission_'+role,'set_live_facility_enabled',{building_id:b.building_id,enabled:true});
const observations=[];for(let i=0;i<6;i++){await new Promise(r=>setTimeout(r,3000));const buildings=(await q('get_buildings',{min_x:40,max_x:760,min_z:-1440,max_z:-880,limit:500})).data.items;observations.push({at:new Date().toISOString(),facilities:Object.entries(built).map(([role,b])=>({role,...buildings.find(x=>x.building_id===b.building_id)})),services:(await q('get_city_services')).data});if(observations.at(-1).facilities.every(b=>b.flags?.includes('Active')&&b.problems==='None'))break;}
const after=(await surveyNetworks()).data.items;if(protectedIds.some(id=>!after.some(s=>s.segment_id===id)))throw new Error('Inspect existing roads/rail changes before opening private zoning');
await writeFile('artifacts/verification/chengtai-civic-real-commissioning.json',JSON.stringify({at:new Date().toISOString(),feeds,observations,protected_roads_and_tracks_preserved:true},null,2));f.record.feeds=feeds;await f.persist();if(!observations.at(-1).facilities.every(b=>b.flags?.includes('Active')&&b.problems==='None'))throw new Error('Inspect remaining facility service problems before private zoning');await f.finish();console.log(JSON.stringify(observations.at(-1)));

