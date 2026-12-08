import{Workflow}from'./workflow.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('direct-industrial-freight-tunnel-native-plan'),segments=[
 ['surface_approach',{prefab:'Small 4 Lane Road',start_x:-2920,start_z:-760,start_node:22413,end_x:-2840,end_z:-880}],
 ['west_portal',{prefab:'Small 4 Lane Road',start_x:-2840,start_z:-880,end_x:-2840,end_z:-1160,start_elevation:0,end_elevation:-36}],
 ['deep_industrial_tunnel',{prefab:'Small 4 Lane Road',start_x:-2840,start_z:-1160,end_x:-2140,end_z:-1000,start_elevation:-36,end_elevation:-36}],
 ['industrial_ground_portal',{prefab:'Small 4 Lane Road',start_x:-2140,start_z:-1000,end_x:-1660,end_z:-1000,end_node:18282,start_elevation:-36,end_elevation:0}]
],results=[];
for(const[label,args]of segments)results.push({label,args,preview:await f.mutate(label,'preview_live_network',args)});const report={at:new Date().toISOString(),session_id:f.record.session_id,results,all_native_previews_ready:results.every(r=>r.preview.state==='preview_ready'),cost_raw:results.reduce((n,r)=>n+(r.preview.cost_raw??0),0),note:'Direct industrial ground access at real existing node18282. Existing industrial roads already reach Linlan interchange; original highway remains unchanged. Planning only.'};await writeFile('artifacts/verification/direct-industrial-freight-tunnel-plan.json',JSON.stringify(report,null,2));await f.finish();console.log(JSON.stringify(report));
