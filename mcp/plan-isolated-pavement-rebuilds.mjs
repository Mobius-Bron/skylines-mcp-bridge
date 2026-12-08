import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyBuildings,surveyNetworks}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';import{project,intersectsBuilding,localRoads}from'./pavement-repair-geometry.mjs';
throw new Error('Retired node-only plan: implicit sidewalk lane connections invalidate the isolation premise. Do not use this plan for further demolition.');
const f=await Workflow.open('plan-whole-isolated-pavement-rebuilds'),all=(await surveyNetworks()).data.items,buildings=(await surveyBuildings()).data.items,walks=all.filter(s=>s.prefab==='Pedestrian Pavement'&&!s.flags.includes('Untouchable')),roads=localRoads(all),adj=new Map(),degree=new Map(),infos=new Map(),half=(await q('get_live_net_prefab',{name:'Pedestrian Pavement'})).data.half_width;
for(const s of all)for(const end of['start','end'])degree.set(s[end+'_node'],(degree.get(s[end+'_node'])??0)+1);
for(const s of walks)for(const end of['start','end']){const id=s[end+'_node'];if(!adj.has(id))adj.set(id,[]);adj.get(id).push(s);}
const seen=new Set(),groups=[];
for(const initial of adj.keys()){
 if(seen.has(initial))continue;
 const nodes=new Map(),segments=new Map(),queue=[initial];
 while(queue.length){
  const id=queue.shift();if(seen.has(id))continue;seen.add(id);
  for(const s of adj.get(id)??[]){
   segments.set(s.segment_id,s);
   for(const end of['start','end']){nodes.set(s[end+'_node'],s[end]);if(!seen.has(s[end+'_node']))queue.push(s[end+'_node']);}
  }
 }
 const ends=[...nodes.keys()].filter(n=>adj.get(n).length===1);
 if(ends.length!==2||[...nodes.keys()].some(n=>degree.get(n)!==adj.get(n).length))continue;
 const a=nodes.get(ends[0]),b=nodes.get(ends[1]),dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
 if(length<40||length>512||[...nodes.values()].some(p=>Math.abs((p.x-a.x)*dz-(p.z-a.z)*dx)/length>1))continue;
 groups.push({nodes:[...nodes],segments:[...segments.values()],a,b,length});
}
groups.sort((a,b)=>Number(!(a.a.x>900&&a.a.x<1320&&a.a.z<-2300))-Number(!(b.a.x>900&&b.a.x<1320&&b.a.z<-2300)));
const report={at:new Date().toISOString(),session_id:f.record.session_id,ready:[],blocked:[]};
for(const[index,g]of groups.entries()){
 const nearest=p=>roads.map(s=>({s,...project(s,p)})).filter(c=>c.d>=8&&c.d<=24).sort((a,b)=>a.d-b.d)[0],a=nearest(g.a),b=nearest(g.b);if(!a||!b||a.s.segment_id===b.s.segment_id)continue;
 const args={prefab:'Pedestrian Pavement',start_x:a.at.x,start_z:a.at.z,start_segment:a.s.segment_id,end_x:b.at.x,end_z:b.at.z,end_segment:b.s.segment_id};let p;try{p=await f.mutate('whole_'+index+'_preview','preview_live_network',args);}catch(e){report.blocked.push({segments:g.segments.map(s=>s.segment_id),reason:e.message});continue;}
 if(p.state!=='preview_ready'&&p.native_errors!=='ObjectCollision'){report.blocked.push({segments:g.segments.map(s=>s.segment_id),reason:p.native_errors??p.state});continue;}
 const obstacles=[];for(const building of buildings.filter(x=>x.prefab!=='Water Pipe Junction'&&Math.abs(x.position.x-(p.details.start.x+p.details.end.x)/2)<400&&Math.abs(x.position.z-(p.details.start.z+p.details.end.z)/2)<400)){
  let info=infos.get(building.prefab);if(!info){info=(await q('get_live_prefab',{name:building.prefab})).data;infos.set(building.prefab,info);}if(intersectsBuilding(p.details.start,p.details.end,building,info,half))obstacles.push({id:building.building_id,prefab:building.prefab,position:building.position,angle:building.angle,ai:info.ai,width:info.width,length:info.length});
 }
 const smallOffices=obstacles.length<=2&&obstacles.every(o=>o.ai==='OfficeBuildingAI'&&o.width<=2&&o.length<=2);
 if(obstacles.length&&!smallOffices){report.blocked.push({segments:g.segments.map(s=>s.segment_id),reason:'Preserve existing buildings or scenery',obstacles});continue;}
 report.ready.push({index,old:g.segments,args,resolved:p.details,small_office_demolitions:obstacles,cost_preview_raw:p.cost_raw});if(report.ready.length>=12)break;
}
await writeFile('artifacts/verification/whole-pavement-rebuild-plan.json',JSON.stringify(report,null,2));f.record.report=report;await f.finish();console.log(JSON.stringify({ready:report.ready.length,blocked:report.blocked.length,plans:report.ready.map(r=>({index:r.index,old:r.old.map(s=>s.segment_id),demolitions:r.small_office_demolitions,cost:r.cost_preview_raw/100,resolved:r.resolved})),blocked_examples:report.blocked.slice(0,3)}));
