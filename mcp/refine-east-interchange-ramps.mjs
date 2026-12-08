import{Workflow}from'./workflow.mjs';
const flow=await Workflow.open('west-interchange-longer-east-ramps');
for(const[label,args]of[
 ['exit_long',{prefab:'HighwayRamp',start_x:-1703.393,start_z:-807.22,start_node:7206,end_x:-1540,end_z:-880,end_node:32019,start_elevation:0,end_elevation:12,control_x:-1620,control_z:-900}],
 ['entry_northeast',{prefab:'HighwayRamp',start_x:-1540,start_z:-880,start_node:32019,end_x:-1428.492,end_z:-835.1034,end_node:5230,start_elevation:12,end_elevation:0,control_x:-1490,control_z:-840}],
 ['entry_ground',{prefab:'HighwayRamp',start_x:-1420,start_z:-940,start_node:23237,end_x:-1345.336,end_z:-857.2004,end_node:22537,start_elevation:0,end_elevation:0,control_x:-1430,control_z:-820}],
 ['entry_long',{prefab:'HighwayRamp',start_x:-1540,start_z:-880,start_node:32019,end_x:-1345.336,end_z:-857.2004,end_node:22537,start_elevation:12,end_elevation:0,control_x:-1460,control_z:-880}],
])console.log(JSON.stringify({label,preview:await flow.mutate(label,'preview_live_network',args)}));
await flow.finish();
