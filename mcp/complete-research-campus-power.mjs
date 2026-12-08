import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('east-research-north-schools-power-spine');
for(const[label,a,b]of[['campus_drop',[2340,800],[2340,660]],['clear_span_north_road',[2340,660],[2340,540]],['secondary_local_feed',[2340,540],[2340,440]],['clear_span_middle_road',[2340,440],[2340,360]]])await f.network(label,{prefab:'Power Line',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});await f.finish();
const services=[];for(const building_id of[15980,14773,13474,48156,26840,35956,27747]){const s=(await q('get_live_facility_status',{building_id})).data;services.push({id:building_id,flags:s.flags,problems:s.problems,status:s.status,vehicles:s.own_vehicle_count});}console.log(JSON.stringify(services));
