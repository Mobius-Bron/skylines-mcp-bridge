import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('south-ridge-alternate-feed-and-fire-service-access');
await f.network('independent_north_turn',{prefab:'Power Line',start_x:-1160,start_z:-2460,end_x:-1160,end_z:-2380},{live:true});
await f.network('alternate_ring_feed',{prefab:'Power Line',start_x:-1160,start_z:-2380,end_x:-840,end_z:-2340},{live:true});
await f.network('utility_fire_service_road',{prefab:'Basic Road',start_x:-896,start_z:-1800,start_node:24916,end_x:-896,end_z:-2520},{live:true,budget:1000000});await f.finish();
