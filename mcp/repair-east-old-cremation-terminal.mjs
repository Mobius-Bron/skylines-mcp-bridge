import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('east-old-cremation-close-conductivity-terminal');await f.network('actual_feed_drop',{prefab:'Power Line',start_x:1288,start_z:-320,start_node:15807,end_x:1288,end_z:-352},{live:true});await f.network('crematory_corner',{prefab:'Power Line',start_x:1288,start_z:-352,end_x:1252,end_z:-360},{live:true});await f.finish();
