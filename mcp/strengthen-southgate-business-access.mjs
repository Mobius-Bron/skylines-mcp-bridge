import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';
const f=await Workflow.open('southgate-business-central-transit-and-local-services');
const source=(await q('get_network_nodes',{min_x:-2040,min_z:-1601,max_x:-1880,max_z:-1599,filter:'Road',limit:100})).data.items.sort((a,b)=>Math.abs(a.position.x+1960)-Math.abs(b.position.x+1960))[0];if(!source)throw new Error('Business connector real node not found');
await f.network('central_north_connection',{prefab:'Basic Road',start_x:source.position.x,start_z:source.position.z,start_node:source.node_id,end_x:-1960,end_z:-1800},{live:true});
for(const[label,prefab,x,z,budget]of[['local_clinic','medicalclinicEU',-2060,-1776,1000000],['local_garden','JapaneseGarden',-1860,-1776,250000]]){
 const a={prefab,x,z,angle:180},p=await f.mutate(label+'_check','preview_live_building',a);console.log(JSON.stringify({label,p}));if(p.state==='preview_ready')await f.building(label,a,{live:true,budget});
}
const nets=(await surveyNetworks()).data.items.filter(x=>/Road/.test(x.prefab));function nearest(x,z){return nets.map(s=>{const dx=s.end.x-s.start.x,dz=s.end.z-s.start.z,t=Math.max(.1,Math.min(.9,((x-s.start.x)*dx+(z-s.start.z)*dz)/(dx*dx+dz*dz)));return{s,d:Math.hypot(s.start.x+t*dx-x,s.start.z+t*dz-z)};}).sort((a,b)=>a.d-b.d)[0].s.segment_id;}
let id;for(const[i,[x,z]]of[[-2440,-1606],[-1966,-1900],[-1966,-2100],[-2260,-2194],[-2554,-1900],[-2510,-1606]].entries()){
 const a={segment_id:nearest(x,z),x,z},r=await f.mutate('stop_'+i,i===0?'create_live_bus_line':'add_live_bus_stop',i===0?{name:'9 南门商务接驳',...a}:{line_id:id,...a});id=r.line_id;
}console.log(JSON.stringify(await f.mutate('close','finish_live_bus_line',{line_id:id})));await f.finish();
