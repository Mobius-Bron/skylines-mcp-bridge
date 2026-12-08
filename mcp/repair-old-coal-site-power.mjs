import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('old-coal-site-local-electricity-terminal');
await f.network('former_coal_site_close_tap',{prefab:'Power Line',start_x:80,start_z:-808,start_node:24861,end_x:80,end_z:-772},{live:true});await f.finish();
