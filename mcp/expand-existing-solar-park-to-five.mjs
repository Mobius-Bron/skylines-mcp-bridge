import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('existing-solar-park-five-plant-clean-capacity');
for(const[label,x]of[['solar4',-2600],['solar5',-2740]])await f.building(label,{prefab:'Solar Power Plant',x,z:-1216,angle:180},{live:true,budget:8000000});
await f.network('outer_west_turn',{prefab:'Power Line',start_x:-2840,start_z:-1400,end_x:-2860,end_z:-1360},{live:true});
await f.network('north_of_road_end',{prefab:'Power Line',start_x:-2860,start_z:-1360,end_x:-2860,end_z:-1100},{live:true});
await f.network('north_solar_backbone',{prefab:'Power Line',start_x:-2860,start_z:-1100,end_x:-2480,end_z:-1100},{live:true});await f.finish();
