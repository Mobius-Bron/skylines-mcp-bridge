import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('campus-feeder-correct-side-stops');const nets=(await surveyNetworks()).data.items.filter(x=>/Road/.test(x.prefab));
function nearest(x,z){return nets.map(s=>{const dx=s.end.x-s.start.x,dz=s.end.z-s.start.z,t=Math.max(.1,Math.min(.9,((x-s.start.x)*dx+(z-s.start.z)*dz)/(dx*dx+dz*dz)));return{s,d:Math.hypot(s.start.x+t*dx-x,s.start.z+t*dz-z)};}).sort((a,b)=>a.d-b.d)[0].s.segment_id;}
for(const[index,x,z]of[[1,-2166,-420],[4,-2554,-420],[5,-2470,-126]])console.log(JSON.stringify(await f.mutate('move_'+index,'move_live_bus_stop',{line_id:207,index,segment_id:nearest(x,z),x,z})));
await f.finish();console.log(JSON.stringify((await q('get_live_transport')).data.items.find(x=>x.line_id===207)));
