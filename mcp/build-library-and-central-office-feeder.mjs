import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';
const f=await Workflow.open('east-cultural-library-and-central-office-transit');
await f.network('complete_civic_east_loop',{prefab:'Basic Road',start_x:1360,start_z:-400,end_x:1360,end_z:-200},{live:true});
console.log(JSON.stringify({library:(await q('get_live_prefab',{name:'Library 01'})).data}));
const args={prefab:'Library 01',x:1320,z:-424,angle:0};const p=await f.mutate('library_check','preview_live_building',args);console.log(JSON.stringify({library_preview:p}));if(p.state==='preview_ready')await f.building('library',args,{live:true,budget:5000000});
const nets=(await surveyNetworks()).data.items.filter(x=>/Road/.test(x.prefab));
function nearest(x,z){return nets.map(s=>{const dx=s.end.x-s.start.x,dz=s.end.z-s.start.z,t=Math.max(.1,Math.min(.9,((x-s.start.x)*dx+(z-s.start.z)*dz)/(dx*dx+dz*dz)));return{s,d:Math.hypot(s.start.x+t*dx-x,s.start.z+t*dz-z)};}).sort((a,b)=>a.d-b.d)[0].s.segment_id;}
let id;for(const[i,[x,z]]of[[1354,700],[1100,642],[954,500],[1154,300],[1154,-100],[1260,-406],[1366,100],[1366,500],[1354,820]].entries()){
 const a={segment_id:nearest(x,z),x,z};const r=await f.mutate('stop_'+i,i===0?'create_live_bus_line':'add_live_bus_stop',i===0?{name:'7 东站文化与办公线',...a}:{line_id:id,...a});id=r.line_id;
}console.log(JSON.stringify(await f.mutate('close_line','finish_live_bus_line',{line_id:id})));await f.finish();
