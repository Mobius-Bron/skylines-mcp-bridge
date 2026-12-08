import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';
const roads=(await surveyNetworks()).data.items.filter(s=>s.prefab.includes('Road')&&!/Bridge|Elevated|Tunnel|Slope/.test(s.prefab));
function road(x,z){const a=roads.map(s=>{const dx=s.end.x-s.start.x,dz=s.end.z-s.start.z,t=Math.max(0,Math.min(1,((x-s.start.x)*dx+(z-s.start.z)*dz)/(dx*dx+dz*dz)));return{s,d:Math.hypot(x-s.start.x-t*dx,z-s.start.z-t*dz)};}).sort((a,b)=>a.d-b.d);if(!a[0]||a[0].d>20)throw new Error('Stop road missing');return a[0].s.segment_id;}
const flow=await Workflow.open('qinglan-academic-bus');let line;
for(const[label,x,z]of[['linlan_east',-1126,-340],['linlan_centre',-1360,-394],['linlan_west',-1594,-220],['high_school',-1800,-154],['primary',-2040,-154],['campus_return',-1800,-166]]){
 const a={segment_id:road(x,z),x,z},r=await flow.mutate(label,line?'add_live_bus_stop':'create_live_bus_line',line?{line_id:line,...a}:{name:'3 青岚学园线',...a});line=r.line_id;console.log(JSON.stringify({label,line,stops:r.stop_count}));
}
console.log(JSON.stringify(await flow.mutate('close','finish_live_bus_line',{line_id:line})));await flow.finish();
