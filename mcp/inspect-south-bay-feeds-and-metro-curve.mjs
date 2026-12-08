import{queryGame as q}from'./bridge-client.mjs';import{Workflow}from'./workflow.mjs';import{writeFile}from'node:fs/promises';
const water=(await q('get_network_nodes',{min_x:-1800,min_z:-2260,max_x:-740,max_z:-2140,filter:'Water Pipe',limit:300})).data;
const f=await Workflow.open('south-bay-m3-native-branch-curve-scout'),args={prefab:'Metro Track',start_x:-752.9108,start_z:-1769.259,start_node:31944,end_x:-1352,end_z:-2172,control_x:-1152.9108,control_z:-2172},preview=await f.mutate('branch_curve','preview_live_network',args);await f.finish();
await writeFile('artifacts/verification/south-bay-feeds-and-m3-scout.json',JSON.stringify({at:new Date().toISOString(),water,args,preview},null,2));console.log(JSON.stringify({water_nodes:water.items,preview}));
