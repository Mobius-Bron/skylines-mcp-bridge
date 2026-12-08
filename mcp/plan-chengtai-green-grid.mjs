import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('chengtai-sixteen-block-native-grid-plan'),xs=[80,240,400,560,720],zs=[-1760,-1600,-1440,-1280,-1120],roads=[];
roads.push({label:'west_access_south',args:{prefab:'Small 4 Lane Road',start_x:200,start_z:-2000,start_node:17191,end_x:200,end_z:-1840}});
roads.push({label:'west_access_north',args:{prefab:'Small 4 Lane Road',start_x:200,start_z:-1840,end_x:240,end_z:-1760}});
roads.push({label:'east_access_south',args:{prefab:'Small 4 Lane Road',start_x:840,start_z:-2000,start_node:12670,end_x:840,end_z:-1760}});
roads.push({label:'east_access_north',args:{prefab:'Small 4 Lane Road',start_x:840,start_z:-1760,end_x:720,end_z:-1760}});
for(let i=0;i<xs.length;i++)for(let j=0;j<zs.length-1;j++)roads.push({label:'vertical_'+i+'_'+j,args:{prefab:i===2?'Small 4 Lane Road':'Basic Road',start_x:xs[i],start_z:zs[j],end_x:xs[i],end_z:zs[j+1]}});
for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length-1;i++)roads.push({label:'horizontal_'+j+'_'+i,args:{prefab:j===0?'Small 4 Lane Road':'Basic Road',start_x:xs[i],start_z:zs[j],end_x:xs[i+1],end_z:zs[j]}});
const results=[];for(const r of roads){const preview=await f.mutate(r.label,'preview_live_network',r.args);results.push({...r,preview});}
const sourceNodes=(await q('get_network_nodes',{min_x:160,max_x:880,min_z:-2020,max_z:-1960,filter:'Water Pipe',limit:100})).data;
const sources=[200,840].map(x=>sourceNodes.items.find(n=>Math.hypot(n.position.x-x,n.position.z+2000)<.5&&n.flags.includes('Water')&&n.flags.includes('Sewage')));
const report={at:new Date().toISOString(),session_id:f.record.session_id,xs,zs,results,ready:results.filter(r=>r.preview.state==='preview_ready').length,sources};
await writeFile('artifacts/verification/chengtai-sixteen-block-grid-plan.json',JSON.stringify(report,null,2));await f.finish();console.log(JSON.stringify({ready:report.ready,total:roads.length,sources,rejected:results.filter(r=>r.preview.state!=='preview_ready')}));

