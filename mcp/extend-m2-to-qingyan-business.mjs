import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('m2-through-extension-to-qingyan-business');
if((await q('get_city_summary')).data.forced_paused)throw new Error('Preserve modal pause');
await f.mutate('arm_current_guard','set_live_milestone_guard',{enabled:true,resume_speed:3});
await f.mutate('resume_after_complete_power','set_simulation',{paused:false,speed:3});
const find=async(id,bounds)=>(await q('get_buildings',{...bounds,limit:100})).data.items.find(b=>b.building_id===id);
const a=await find(47544,{min_x:340,min_z:-2020,max_x:410,max_z:-1940}),b=await find(37130,{min_x:1220,min_z:-2340,max_x:1290,max_z:-2270});
const source=a?.network_nodes.filter(n=>n.prefab==='Metro Station Track').sort((a,b)=>b.position.x-a.position.x)[0],end=b?.network_nodes.filter(n=>n.prefab==='Metro Station Track').sort((a,b)=>a.position.x-b.position.x)[0];if(!source||!end)throw new Error('Actual physical platforms required');
await f.network('east_ridge_departure_curve',{prefab:'Metro Track',start_x:source.position.x,start_z:source.position.z,start_node:source.node_id,end_x:816,end_z:-2100,control_x:816,control_z:source.position.z},{live:true,budget:7000000});
await f.network('qingyan_arrival_curve',{prefab:'Metro Track',start_x:816,start_z:-2100,end_x:end.position.x,end_z:end.position.z,end_node:end.node_id,control_x:816,control_z:end.position.z},{live:true,budget:7000000});
let status;for(let i=0;i<15;i++){status=(await q('get_live_facility_status',{building_id:37130})).data;if(status.flags.includes('Active')&&!status.problems.includes('Electricity'))break;await new Promise(r=>setTimeout(r,1000));}if(!status.flags.includes('Active')||status.problems.includes('Electricity'))throw new Error('Station must have actual electricity first');
await f.mutate('outbound_business','insert_live_metro_stop',{line_id:48,index:6,station_id:37130});await f.mutate('return_east_ridge','insert_live_metro_stop',{line_id:48,index:7,station_id:47544});await f.mutate('through_route_name','rename_live_line',{line_id:48,name:'M2 西城文苑商务线'});
const checks=[];let stable=0;for(let i=0;i<40&&stable<3;i++){const p=(await q('get_live_line_paths',{line_id:48})).data;checks.push({at:new Date().toISOString(),...p});stable=p.all_paths_ready&&p.line.vehicles>0?stable+1:0;if(stable<3)await new Promise(r=>setTimeout(r,2000));}
await writeFile('artifacts/verification/m2-qingyan-operating-paths.json',JSON.stringify(checks,null,2));if(stable<3)throw new Error('M2 path readiness still pending');f.record.final_line=checks.at(-1).line;await f.finish();console.log(JSON.stringify({station:37130,line:checks.at(-1).line,all_paths_ready:true}));
