import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';
const roads=(await surveyNetworks()).data.items.filter(s=>s.prefab.includes('Road')&&!/Bridge|Elevated|Tunnel|Slope/.test(s.prefab));
function near(x,z){const a=roads.map(s=>{const dx=s.end.x-s.start.x,dz=s.end.z-s.start.z,t=Math.max(0,Math.min(1,((x-s.start.x)*dx+(z-s.start.z)*dz)/(dx*dx+dz*dz)));return{s,d:Math.hypot(x-s.start.x-t*dx,z-s.start.z-t*dz)};}).sort((a,b)=>a.d-b.d);if(!a[0]||a[0].d>20)throw new Error('Surface bus-stop road missing');return a[0].s.segment_id;}
const flow=await Workflow.open('linlan-industrial-commuter-bus');let line;
for(const[label,x,z]of[['housing',-1366,-340],['south_housing',-1480,-634],['industry_spine',-1426,-1060],['industry_south',-1540,-1234],['industry_west',-1654,-1060],['return_housing',-1594,-580]]){
 const a={segment_id:near(x,z),x,z};const r=await flow.mutate(label,line?'add_live_bus_stop':'create_live_bus_line',line?{line_id:line,...a}:{name:'2 林岚产业通勤线',...a});line=r.line_id;console.log(JSON.stringify({label,line,stops:r.stop_count}));
}
console.log(JSON.stringify(await flow.mutate('close','finish_live_bus_line',{line_id:line})));await flow.finish();
