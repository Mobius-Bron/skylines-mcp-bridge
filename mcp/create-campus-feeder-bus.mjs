import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';
const f=await Workflow.open('university-station-local-feeder-bus');
const nets=(await surveyNetworks()).data.items.filter(x=>/Road/.test(x.prefab));
function nearest(x,z){return nets.map(s=>{const dx=s.end.x-s.start.x,dz=s.end.z-s.start.z,t=Math.max(.1,Math.min(.9,((x-s.start.x)*dx+(z-s.start.z)*dz)/(dx*dx+dz*dz)));return{s,d:Math.hypot(s.start.x+t*dx-x,s.start.z+t*dz-z)};}).sort((a,b)=>a.d-b.d)[0].s.segment_id;}
const points=[[-2350,-126],[-2154,-420],[-2260,-714],[-2460,-714],[-2566,-420],[-2470,-114]];let id;
for(let i=0;i<points.length;i++){const[x,z]=points[i],a={segment_id:nearest(x,z),x,z};const r=await f.mutate('stop_'+i,i===0?'create_live_bus_line':'add_live_bus_stop',i===0?{name:'4 大学站社区接驳',...a}:{line_id:id,...a});id=r.line_id;}
console.log(JSON.stringify(await f.mutate('close','finish_live_bus_line',{line_id:id})));await f.finish();
console.log(JSON.stringify({summary:(await q('get_city_summary')).data}));
