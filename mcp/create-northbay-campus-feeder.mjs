import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('northbay-campus-and-university-metro-feeder');const nets=(await surveyNetworks()).data.items.filter(x=>/Road/.test(x.prefab));
function nearest(x,z){return nets.map(s=>{const dx=s.end.x-s.start.x,dz=s.end.z-s.start.z,t=Math.max(.1,Math.min(.9,((x-s.start.x)*dx+(z-s.start.z)*dz)/(dx*dx+dz*dz)));return{s,d:Math.hypot(s.start.x+t*dx-x,s.start.z+t*dz-z)};}).sort((a,b)=>a.d-b.d)[0].s.segment_id;}
let id;for(const[i,[x,z]]of[[-2350,-126],[-2074,-80],[-2074,80],[-1874,240],[-2180,326],[-2286,120]].entries()){
 const a={segment_id:nearest(x,z),x,z};const r=await f.mutate('stop_'+i,i===0?'create_live_bus_line':'add_live_bus_stop',i===0?{name:'8 北湾学园接驳',...a}:{line_id:id,...a});id=r.line_id;
}console.log(JSON.stringify(await f.mutate('close','finish_live_bus_line',{line_id:id})));await f.finish();
const s=(await q('get_live_facility_status',{building_id:28402})).data;console.log(JSON.stringify({solar:{flags:s.flags,problems:s.problems,status:s.status}}));
for(const building_id of[34785,26167]){const b=(await q('get_live_facility_status',{building_id})).data;console.log(JSON.stringify({building_id,flags:b.flags,problems:b.problems,status:b.status}));}
