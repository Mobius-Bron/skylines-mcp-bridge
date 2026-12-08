import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('southgate-metro-local-feeder-bus');const nets=(await surveyNetworks()).data.items.filter(x=>/Road/.test(x.prefab));
function nearest(x,z){return nets.map(s=>{const dx=s.end.x-s.start.x,dz=s.end.z-s.start.z,t=Math.max(.1,Math.min(.9,((x-s.start.x)*dx+(z-s.start.z)*dz)/(dx*dx+dz*dz)));return{s,d:Math.hypot(s.start.x+t*dx-x,s.start.z+t*dz-z)};}).sort((a,b)=>a.d-b.d)[0].s.segment_id;}
let id;for(const[i,[x,z]]of[[-2440,-1606],[-2166,-1900],[-2260,-2194],[-2460,-2194],[-2554,-1900],[-2510,-1606]].entries()){
 const a={segment_id:nearest(x,z),x,z};const r=await f.mutate('stop_'+i,i===0?'create_live_bus_line':'add_live_bus_stop',i===0?{name:'5 南门站社区接驳',...a}:{line_id:id,...a});id=r.line_id;
}console.log(JSON.stringify(await f.mutate('close','finish_live_bus_line',{line_id:id})));await f.finish();
console.log(JSON.stringify({metro:(await q('get_live_transport')).data.items.filter(x=>x.transport_info==='Metro').map(x=>({name:x.name,vehicles:x.vehicles,riders:x.resident_passengers_native_average,length:x.length}))}));
