import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyBuildings,surveyNetworks}from'./city-survey.mjs';import{writeFile,readFile}from'node:fs/promises';import{project,intersectsBuilding,localRoads,roadPositionsConnected}from'./pavement-repair-geometry.mjs';
throw new Error('Retired node-only repair: native NetNode.m_lane connections must be included. Use audit-native-pavement-lane-connectivity.mjs; do not replay this experiment.');
const f=await Workflow.open('repair-existing-pavement-native-road-anchors'),report={started_at:new Date().toISOString(),session_id:f.record.session_id,links:[],skipped:[],state:'running'},file='artifacts/verification/pavement-road-repair-current.json';
const infos=new Map(),skipNodes=new Set();const halfWidth=(await q('get_live_net_prefab',{name:'Pedestrian Pavement'})).data.half_width;let counter=0;
const save=async()=>{report.last_updated=new Date().toISOString();await writeFile(file,JSON.stringify(report,null,2));f.record.report=report;await f.persist();};
try{
 for(let round=0;round<220;round++){
  const city=(await q('get_city_summary')).data;if(!city.paused||city.forced_paused)throw new Error('Preserve changed simulation/modal state');
  try{await readFile('artifacts/pedestrian-repair-stop');report.state='requested_stop';break;}catch(e){if(e.code!=='ENOENT')throw e;}
  if(report.links.reduce((s,l)=>s+l.cost_raw,0)>500000)throw new Error('Bounded pavement repair budget reached');
  const before=(await surveyNetworks()).data.items,buildings=(await surveyBuildings()).data.items,degree=new Map(),positions=new Map(),walks=before.filter(s=>s.prefab==='Pedestrian Pavement'&&!s.flags.includes('Untouchable'));
  for(const s of before)for(const end of['start','end']){const id=s[end+'_node'];degree.set(id,(degree.get(id)??0)+1);positions.set(id,s[end]);}
  const candidates=[];for(const walk of walks)for(const end of['start','end']){const id=walk[end+'_node'];if(skipNodes.has(id)||degree.get(id)!==1)continue;const p=walk[end],other=walk[end==='start'?'end':'start'],vx=p.x-other.x,vz=p.z-other.z;
   for(const road of localRoads(before)){const r=project(road,p);if(r.d<8||r.d>24)continue;const dot=((r.at.x-p.x)*vx+(r.at.z-p.z)*vz)/(r.d*Math.hypot(vx,vz));if(dot<.45)continue;candidates.push({id,p,road,...r});}
  }
  candidates.sort((a,b)=>a.d-b.d);if(!candidates.length){report.state='eligible_endpoints_processed';break;}
  const node=candidates[0].id,options=candidates.filter(c=>c.id===node).slice(0,4);let built=false;const reasons=[];
  for(const candidate of options){
   const label='join_'+counter++,args={prefab:'Pedestrian Pavement',start_x:candidate.p.x,start_z:candidate.p.z,start_node:node,end_x:candidate.at.x,end_z:candidate.at.z,end_segment:candidate.road.segment_id};let preview;
   try{preview=await f.mutate(label+'_preview','preview_live_network',args);}catch(e){reasons.push({road:candidate.road.segment_id,error:e.message});continue;}
   if(preview.state!=='preview_ready'||preview.cost_raw>50000){reasons.push({road:candidate.road.segment_id,rejected:preview.native_errors??preview.state});continue;}
   const a=preview.details.start,b=preview.details.end;if(Math.hypot(a.x-candidate.p.x,a.z-candidate.p.z)>.25){reasons.push({road:candidate.road.segment_id,rejected:'Existing pavement endpoint would move'});continue;}
   const nearby=buildings.filter(x=>x.prefab!=='Water Pipe Junction'&&Math.abs(x.position.x-(a.x+b.x)/2)<200&&Math.abs(x.position.z-(a.z+b.z)/2)<200),obstacles=[];
   for(const building of nearby){let info=infos.get(building.prefab);if(!info){info=(await q('get_live_prefab',{name:building.prefab})).data;infos.set(building.prefab,info);}if(intersectsBuilding(a,b,building,info,halfWidth))obstacles.push({id:building.building_id,prefab:building.prefab});}
   if(obstacles.length){reasons.push({road:candidate.road.segment_id,rejected:'Preserve occupied/scenery footprints',obstacles});continue;}
   const result=await f.network(label,args,{live:true,budget:50000});const after=(await surveyNetworks()).data.items,afterBuildings=(await surveyBuildings()).data.items,byId=new Map(afterBuildings.map(b=>[b.building_id,b]));
   const lost=buildings.filter(b=>!byId.has(b.building_id)||byId.get(b.building_id).prefab!==b.prefab);if(lost.length){report.unexpected_building_changes=lost.map(b=>({id:b.building_id,prefab:b.prefab}));throw new Error('Stop: inspect unexpected building changes');}
   if(before.filter(s=>/Highway|Train.*Track|Metro.*Track/.test(s.prefab)).some(s=>!after.some(x=>x.segment_id===s.segment_id)))throw new Error('Protected highway or rail changed');
   if(!roadPositionsConnected(after,candidate.road.start,candidate.road.end))throw new Error('Original local road route needs inspection');
   const roadConnected=after.some(s=>/Road/.test(s.prefab)&&(s.start_node===result.details.last_node||s.end_node===result.details.last_node));if(!roadConnected)throw new Error('Permanent shared road node missing');
   report.links.push({at:new Date().toISOString(),pavement_endpoint:node,road_target:candidate.road.segment_id,cost_raw:result.cost_raw,result:result.details,preserved_buildings:buildings.length});built=true;break;
  }
  if(!built){skipNodes.add(node);report.skipped.push({endpoint:node,reasons});}
  await save();if(report.links.length&&report.links.length%5===0)console.log(JSON.stringify({connected_endpoints:report.links.length,skipped:report.skipped.length,cost:report.links.reduce((s,l)=>s+l.cost_raw,0)/100}));
 }
 if(report.state==='running')report.state='bounded_iteration_limit';report.finished_at=new Date().toISOString();await save();await f.finish();console.log(JSON.stringify({state:report.state,links:report.links.length,skipped:report.skipped.length,cost:report.links.reduce((s,l)=>s+l.cost_raw,0)/100}));
}catch(e){report.state='stopped_for_inspection';report.error=e.message;await save();throw e;}
