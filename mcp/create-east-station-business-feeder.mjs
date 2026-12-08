import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('east-station-and-business-feeder-bus'),nets=(await surveyNetworks()).data.items.filter(x=>/Road/.test(x.prefab));
function nearest(x,z){return nets.map(s=>{const dx=s.end.x-s.start.x,dz=s.end.z-s.start.z,t=Math.max(.1,Math.min(.9,((x-s.start.x)*dx+(z-s.start.z)*dz)/(dx*dx+dz*dz)));return{s,d:Math.hypot(s.start.x+t*dx-x,s.start.z+t*dz-z)};}).sort((a,b)=>a.d-b.d)[0].s.segment_id;}
let id;for(const[i,[x,z]]of[[1366,700],[1354,820],[1354,500],[1354,100],[1160,-194],[966,100],[1160,630]].entries()){
 const a={segment_id:nearest(x,z),x,z};const r=await f.mutate('stop_'+i,i===0?'create_live_bus_line':'add_live_bus_stop',i===0?{name:'6 东站商务接驳',...a}:{line_id:id,...a});id=r.line_id;
}console.log(JSON.stringify(await f.mutate('close','finish_live_bus_line',{line_id:id})));await f.finish();
const e=(await q('get_economy')).data;console.log(JSON.stringify({funds:e.cash_display,net:e.cash_delta_display,unemployment:e.unemployment}));
