import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';
const roads=(await surveyNetworks()).data.items.filter(s=>s.prefab==='Basic Road');
const segmentFor=(x,z)=>{
 const candidates=roads.map(s=>{const dx=s.end.x-s.start.x,dz=s.end.z-s.start.z,t=Math.max(0,Math.min(1,((x-s.start.x)*dx+(z-s.start.z)*dz)/(dx*dx+dz*dz)));return{s,d:Math.hypot(x-s.start.x-t*dx,z-s.start.z-t*dz)};}).sort((a,b)=>a.d-b.d);
 if(!candidates.length||candidates[0].d>20)throw new Error('No nearby surface road');return candidates[0].s.segment_id;
};
const flow=await Workflow.open('first-cross-river-bus-line');let line;
for(const[label,x,z]of[['old_north',360,694],['old_east',474,600],['old_industry',360,306],['south_main',-246,-400],['high_school',-360,-494],['primary_school',-474,-380]]){
 const args={segment_id:segmentFor(x,z),x,z};
 const result=await flow.mutate(label,line?'add_live_bus_stop':'create_live_bus_line',line?{line_id:line,...args}:{name:'1 双岸通勤线',...args});
 line=result.line_id;console.log(JSON.stringify({label,...result}));
}
console.log(JSON.stringify(await flow.mutate('close_loop','finish_live_bus_line',{line_id:line})));
await flow.finish();
