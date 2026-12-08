import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
console.log(JSON.stringify({facility:(await q('get_live_prefab',{name:'Combustion Plant'})).data,services:(await q('get_city_services')).data}));
const flow=await Workflow.open('waste-recovery-combustion-plants');
for(const night of [false,true])await flow.mutate('garbage_budget_'+night,'set_service_budget',{service:'Garbage',budget:150,night});
await flow.network('west_extension',{prefab:'Small 4 Lane Road',start_x:-2140,start_z:-1240,end_x:-2380,end_z:-1240},{live:true});
await flow.network('west_water',{prefab:'Water Pipe',start_x:-2140,start_z:-1240,end_x:-2380,end_z:-1240},{live:true});
await flow.network('west_power',{prefab:'Power Line',start_x:-2140,start_z:-1400,end_x:-2340,end_z:-1400},{live:true});
await flow.network('west_terminal',{prefab:'Power Line',start_x:-2340,start_z:-1400,end_x:-2340,end_z:-1310},{live:true});
for(const[label,x,z,angle]of[['west_a',-2220,-1264,0],['west_b',-2320,-1264,0],['old_east',780,244,0],['south',142,-724,180]]){
 const args={prefab:'Combustion Plant',x,z,angle};const p=await flow.mutate(label+'_check','preview_live_building',args);console.log(JSON.stringify({label,preview:p}));if(p.state==='preview_ready')await flow.building(label,args,{live:true,budget:5000000});
}
await flow.finish();
