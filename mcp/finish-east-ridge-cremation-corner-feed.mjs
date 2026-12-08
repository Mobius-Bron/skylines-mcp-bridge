import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('east-ridge-cremation-precise-corner-feed');for(const[label,a,b]of[['north_of_front',[184,-2356],[184,-2320]],['cross_above_building',[184,-2320],[244,-2320]],['rear_corner',[244,-2320],[244,-2340]]])await f.network(label,{prefab:'Power Line',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});await f.finish();
