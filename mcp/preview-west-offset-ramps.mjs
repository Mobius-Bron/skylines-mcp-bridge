import{Workflow}from'./workflow.mjs';
const flow=await Workflow.open('west-interchange-offset-north-ramps');
for(const[label,args]of[
 ['north_exit',{prefab:'HighwayRamp',start_x:-1535.207,start_z:-782.4595,start_node:11998,end_x:-1540,end_z:-720,start_elevation:0,end_elevation:12,control_x:-1580,control_z:-750}],
 ['north_entry',{prefab:'HighwayRamp',start_x:-1600,start_z:-640,start_node:357,end_x:-1704.342,end_z:-779.0222,end_node:21258,start_elevation:0,end_elevation:0,control_x:-1640,control_z:-760}],
])console.log(JSON.stringify({label,preview:await flow.mutate(label,'preview_live_network',args)}));
await flow.finish();
