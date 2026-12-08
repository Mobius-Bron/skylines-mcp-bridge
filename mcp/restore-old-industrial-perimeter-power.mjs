import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('old-coal-retirement-industrial-east-feeder');
for(const[label,args]of[
['east_clear_edge',{prefab:'Power Line',start_x:80,start_z:-840,start_node:26571,end_x:240,end_z:-840}],
['industrial_perimeter_north',{prefab:'Power Line',start_x:240,start_z:-840,end_x:240,end_z:-600}],
['close_to_factory_edge',{prefab:'Power Line',start_x:240,start_z:-600,end_x:212,end_z:-600}]])await f.network(label,args,{live:true});await f.finish();
console.log(JSON.stringify({fire:(await q('get_live_facility_status',{building_id:3048})).data.problems}));
