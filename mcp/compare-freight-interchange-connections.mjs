import{Workflow}from'./workflow.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('compare-freight-interchange-native-endpoints'),candidates=[
 ['matching_medium_raised',{prefab:'Medium Road',start_x:-1860,start_z:-720,end_x:-1540,end_z:-720,end_node:14396,start_elevation:0,end_elevation:12}],
 ['ground_portal_to_357',{prefab:'Small 4 Lane Road',start_x:-2240,start_z:-720,end_x:-1600,end_z:-640,end_node:357,start_elevation:-36,end_elevation:0}],
 ['deep_east_to_ground_variant',{prefab:'Small 4 Lane Road',start_x:-2320,start_z:-880,end_x:-2240,end_z:-720,start_elevation:-36,end_elevation:-36}]
];const results=[];for(const[label,args]of candidates)results.push({label,args,preview:await f.mutate(label,'preview_live_network',args)});await writeFile('artifacts/verification/freight-interchange-connection-comparison.json',JSON.stringify({at:new Date().toISOString(),results},null,2));await f.finish();console.log(JSON.stringify(results));
