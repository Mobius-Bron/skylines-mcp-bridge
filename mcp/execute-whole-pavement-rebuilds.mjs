import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyBuildings,surveyNetworks}from'./city-survey.mjs';import{readFile,writeFile}from'node:fs/promises';import{project,localRoads,roadPositionsConnected}from'./pavement-repair-geometry.mjs';
throw new Error('Historical experiment complete. Original lane connectivity was not recorded before rebuilding; do not replay this plan or attribute these routes to a proven repair.');
const selected=process.argv[2]??'all';if(!/^(?:all|\d+(?:,\d+)*)$/.test(selected))throw new Error('Invalid selected plan indices');const selectedIds=new Set(selected.split(',').map(Number));
const f=await Workflow.open('rebuild-pedestrian-shortcuts-'+selected.replaceAll(',','_')),plan=JSON.parse(await readFile('artifacts/verification/whole-pavement-rebuild-plan.json','utf8'));if(plan.session_id!==f.record.session_id)throw new Error('Foreign plan');
const report={started_at:new Date().toISOString(),session_id:f.record.session_id,selected,completed:[],state:'running'},file='artifacts/verification/whole-pavement-rebuild-results-'+selected+'.json';const save=async()=>{report.last_updated=new Date().toISOString();await writeFile(file,JSON.stringify(report,null,2));f.record.report=report;await f.persist();};
try{
 for(const p of[...plan.ready].filter(p=>selected==='all'||selectedIds.has(p.index)).sort((a,b)=>a.small_office_demolitions.length-b.small_office_demolitions.length)){
  const city=(await q('get_city_summary')).data;if(!city.paused||city.forced_paused)throw new Error('Controlled maintenance pause required');
  const all=(await surveyNetworks()).data.items,beforeBuildings=(await surveyBuildings()).data.items;
  for(const old of p.old)if(!all.some(s=>s.segment_id===old.segment_id&&s.prefab===old.prefab&&Math.hypot(s.start.x-old.start.x,s.start.z-old.start.z)<.25&&Math.hypot(s.end.x-old.end.x,s.end.z-old.end.z)<.25))throw new Error('Original isolated pavement changed; replan');
  const nearest=point=>localRoads(all).map(s=>({s,...project(s,point)})).sort((a,b)=>a.d-b.d)[0],a=nearest(p.resolved.start),b=nearest(p.resolved.end);if(a.d>2||b.d>2)throw new Error('Local road anchors changed');
  const args={prefab:'Pedestrian Pavement',start_x:a.at.x,start_z:a.at.z,start_segment:a.s.segment_id,end_x:b.at.x,end_z:b.at.z,end_segment:b.s.segment_id},prefix='route_'+p.index;
  report.active={index:p.index,old:p.old,args,planned_office_demolitions:p.small_office_demolitions};await save();
  const removed=[];
  for(const office of p.small_office_demolitions){const quote=await f.mutate(prefix+'_office_quote_'+office.id,'preview_live_building_removal',{building_id:office.id});if(quote.service!=='Office'||quote.prefab!==office.prefab)throw new Error('Small office identity changed');await f.mutate(prefix+'_office_remove_'+office.id,'remove_live_building',{quote_id:quote.quote_id,allow_occupied:true,allow_service_or_original:false});removed.push(office.id);}
  for(const old of p.old){const quote=await f.mutate(prefix+'_path_quote_'+old.segment_id,'get_live_removal_quote',{segment_id:old.segment_id});await f.mutate(prefix+'_path_remove_'+old.segment_id,'remove_live_network',{quote_id:quote.quote_id,allow_highway_removal:false});}
  let rebuilt;
  try{
   const preview=await f.mutate(prefix+'_replacement_check','preview_live_network',args);if(preview.state!=='preview_ready'||preview.cost_raw>200000)throw new Error('Replacement rejected: '+JSON.stringify(preview));rebuilt=await f.network(prefix+'_replacement',args,{live:true,budget:200000});
  }catch(e){
   if(!f.record.steps[prefix+'_replacement_apply']?.operation){
    report.restoration=[];for(const old of p.old){const restored=await f.network(prefix+'_restore_'+old.segment_id,{prefab:old.prefab,start_x:old.start.x,start_z:old.start.z,end_x:old.end.x,end_z:old.end.z},{live:true,budget:200000});report.restoration.push(restored.details);}
   }
   throw e;
  }
  const after=(await surveyNetworks()).data.items,buildings=(await surveyBuildings()).data.items,byId=new Map(buildings.map(b=>[b.building_id,b])),expected=new Set(removed),lost=beforeBuildings.filter(b=>!expected.has(b.building_id)&&(!byId.has(b.building_id)||byId.get(b.building_id).prefab!==b.prefab));
  if(lost.length){report.unexpected_building_changes=lost.map(b=>({id:b.building_id,prefab:b.prefab}));throw new Error('Unexpected building changes; inspect');}
  if(all.filter(s=>/Highway|Train.*Track|Metro.*Track/.test(s.prefab)).some(s=>!after.some(x=>x.segment_id===s.segment_id)))throw new Error('Protected transport changed');
  for(const road of[a.s,b.s])if(!roadPositionsConnected(after,road.start,road.end))throw new Error('Original local road continuity needs inspection');
  const anchors=[rebuilt.details.first_node,rebuilt.details.last_node].map(id=>({id,roads:after.filter(s=>/Road/.test(s.prefab)&&(s.start_node===id||s.end_node===id)).map(s=>s.segment_id)}));if(anchors.some(a=>!a.roads.length))throw new Error('Actual shared road node missing');
  report.completed.push({index:p.index,old_segments:p.old.map(s=>s.segment_id),removed_small_offices:removed,cost_raw:rebuilt.cost_raw,result:rebuilt.details,anchors,preserved_other_buildings:beforeBuildings.length-removed.length});report.active=null;await save();console.log(JSON.stringify(report.completed.at(-1)));
 }
 report.state='completed_repair_batch';report.finished_at=new Date().toISOString();await save();await f.finish();
}catch(e){report.state='stopped_for_inspection';report.error=e.message;await save();throw e;}
