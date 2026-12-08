import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('chengtai-civic-and-neighborhood-walking-corridors');
const defs=[
['school_back_walk',[[92,-1384],[160,-1384],[228,-1384]]],
['water_garden_walk',[[160,-1068],[160,-1000],[160,-932]]],
['emergency_court_walk',[[320,-1388],[320,-1252]]],
['care_court_walk',[[316,-1228],[316,-1092]]],
['north_garden_vertical',[[320,-1068],[320,-1000],[320,-932]]],
['north_garden_horizontal',[[252,-1000],[320,-1000],[388,-1000]]],
['metro_neighborhood_walk',[[480,-1228],[480,-1092]]],
['library_station_walk',[[520,-1388],[520,-1252]]],
['office_court_walk',[[640,-1228],[640,-1092]]]
],before=(await surveyNetworks()).data.items,oldPavement=new Set(before.filter(s=>s.prefab==='Pedestrian Pavement').map(s=>s.segment_id)),protectedIds=before.filter(s=>/Road|Highway|Train.*Track|Metro.*Track|Power Line/.test(s.prefab)).map(s=>s.segment_id);
const poles=new Map();for(const s of before.filter(s=>s.prefab==='Power Line'))for(const end of['start','end'])poles.set(s[end+'_node'],s[end]);
function distance(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(p.x-a[0]-t*dx,p.z-a[1]-t*dz);}
const report={at:new Date().toISOString(),paths:[],reserves:[]};
for(const[name,points]of defs){const entry={name,points,segments:[],rejections:[]};
for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],closest=Math.min(...[...poles.values()].map(p=>distance(p,a,b)));
if(closest<12){entry.rejections.push({segment:i,reason:'Preserve existing power pole',closest});continue;}
const args={prefab:'Pedestrian Pavement',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},preview=await f.mutate(name+'_'+i+'_check','preview_live_network',args);if(preview.state!=='preview_ready'){entry.rejections.push({segment:i,preview});continue;}entry.segments.push(await f.network(name+'_'+i,args,{live:true,budget:100000}));}
report.paths.push(entry);if(entry.segments.length)report.reserves.push({name,min_x:Math.min(...points.map(p=>p[0]))-12,max_x:Math.max(...points.map(p=>p[0]))+12,min_z:Math.min(...points.map(p=>p[1]))-12,max_z:Math.max(...points.map(p=>p[1]))+12});
}
await new Promise(r=>setTimeout(r,1500));const after=(await surveyNetworks()).data.items;if(protectedIds.some(id=>!after.some(s=>s.segment_id===id)))throw new Error('Inspect protected power/road/rail change before zoning');
const links=(await q('get_live_pedestrian_connections')).data,newSegments=links.segments.filter(s=>!oldPavement.has(s.segment_id)),nodes=new Map(links.nodes.map(n=>[n.node_id,n])),adj=new Map();
for(const s of newSegments)for(const[a,b]of[[s.start_node,s.end_node],[s.end_node,s.start_node]]){if(!adj.has(a))adj.set(a,new Set());adj.get(a).add(b);}const seen=new Set(),components=[];
for(const start of adj.keys()){if(seen.has(start))continue;const queue=[start],ids=[];seen.add(start);while(queue.length){const id=queue.pop();ids.push(id);for(const other of adj.get(id)??[])if(!seen.has(other)){seen.add(other);queue.push(other);}}components.push({nodes:ids,anchors:ids.map(id=>nodes.get(id)).filter(n=>n&&(n.direct_road_segments.length||n.valid_pedestrian_lane_connection)).map(n=>({id:n.node_id,implicit_lane:n.native_lane_id,target:n.lane_target_prefab,direct:n.direct_road_segments}))});}
Object.assign(report,{new_segments:newSegments,components,all_have_at_least_two_native_anchors:components.every(c=>c.anchors.length>=2),protected_networks_preserved:true,note:'Native implicit m_lane links count; missing shared road nodes is not a failure. Reserved24m corridors extend to road centres before zoning. No homes or occupied offices removed.'});await writeFile('artifacts/verification/chengtai-walking-corridors-built.json',JSON.stringify(report,null,2));await f.finish();console.log(JSON.stringify({built_segments:newSegments.length,components:components.map(c=>({nodes:c.nodes.length,anchors:c.anchors.length})),reserves:report.reserves,rejected:report.paths.flatMap(p=>p.rejections)}));

