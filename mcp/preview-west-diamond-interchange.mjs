import{Workflow}from'./workflow.mjs';
const flow=await Workflow.open('west-diamond-interchange-survey');
const proposals=[
 ['north_approach',{prefab:'Medium Road',start_x:-1600,start_z:-640,start_node:357,end_x:-1540,end_z:-720,start_elevation:0,end_elevation:12}],
 ['overpass',{prefab:'Medium Road',start_x:-1540,start_z:-720,end_x:-1540,end_z:-880,start_elevation:12,end_elevation:12}],
 ['south_approach',{prefab:'Medium Road',start_x:-1540,start_z:-880,end_x:-1420,end_z:-940,start_elevation:12,end_elevation:0}],
 ['westbound_exit',{prefab:'HighwayRamp',start_x:-1451.254,start_z:-795.8979,start_node:23614,end_x:-1540,end_z:-720,start_elevation:0,end_elevation:12,control_x:-1500,control_z:-720}],
 ['westbound_entry',{prefab:'HighwayRamp',start_x:-1540,start_z:-720,end_x:-1618.249,end_z:-777.5474,end_node:19461,start_elevation:12,end_elevation:0,control_x:-1580,control_z:-760}],
 ['eastbound_exit',{prefab:'HighwayRamp',start_x:-1611.784,start_z:-809.6808,start_node:18722,end_x:-1540,end_z:-880,start_elevation:0,end_elevation:12,control_x:-1570,control_z:-855}],
 ['eastbound_entry',{prefab:'HighwayRamp',start_x:-1540,start_z:-880,end_x:-1428.492,end_z:-835.1034,end_node:5230,start_elevation:12,end_elevation:0,control_x:-1500,control_z:-880}],
];
for(const[label,args]of proposals){const p=await flow.mutate(label,'preview_live_network',args);console.log(JSON.stringify({label,preview:p}));}
await flow.finish();
