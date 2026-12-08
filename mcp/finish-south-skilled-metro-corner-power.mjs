import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('south-skilled-metro-final-corner-power');await f.network('station_northeast_corner',{prefab:'Power Line',start_x:2800,start_z:-1100,end_x:2760,end_z:-1076},{live:true});await f.finish();
