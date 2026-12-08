import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('chengtai-m4-direct-city-core-metro-plan');
const nodes=(await q('get_network_nodes',{min_x:-760,max_x:900,min_z:-2020,max_z:-400,filter:'Metro',limit:1000})).data.items;
const at=id=>{const n=nodes.find(n=>n.node_id===id);if(!n)throw new Error('Actual metro node missing '+id);return n;};
const west=at(22907),east=at(32507),campus=at(481),ridge=at(19898);
const segments=[
{label:'north_direct_core',args:{prefab:'Metro Track',start_x:west.position.x,start_z:west.position.z,start_node:west.node_id,start_elevation:-12,end_x:campus.position.x,end_z:campus.position.z,end_node:campus.node_id,end_elevation:-12,control_x:campus.position.x,control_z:west.position.z}},
{label:'south_direct_ridge',args:{prefab:'Metro Track',start_x:east.position.x,start_z:east.position.z,start_node:east.node_id,start_elevation:-12,end_x:ridge.position.x,end_z:ridge.position.z,end_node:ridge.node_id,end_elevation:0,control_x:800,control_z:east.position.z}}
],results=[];
for(const p of segments){let preview;try{preview=await f.mutate(p.label,'preview_live_network',p.args);}catch(e){if(f.record.steps[p.label]?.operation?.state!=='failed')throw e;results.push({...p,error:f.record.steps[p.label].operation.error});continue;}results.push({...p,preview});}
const report={at:new Date().toISOString(),session_id:f.record.session_id,results,ready:results.filter(p=>p.preview?.state==='preview_ready').length,note:'Normal native metro tunnel/control-point validation using actual new platform endpoints and existing nearby track nodes. No original track or motorway removal.'};await writeFile('artifacts/verification/chengtai-m4-native-direct-route-plan.json',JSON.stringify(report,null,2));await f.finish();console.log(JSON.stringify(report));

