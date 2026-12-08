import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('south-ridge-local-solar-supply-independent-reserve');
const a={prefab:'Solar Power Plant',x:-500,z:-1576,angle:180};const p=await f.mutate('native_site_check','preview_live_building',a);console.log(JSON.stringify({p}));if(p.state!=='preview_ready')throw new Error('Choose another native-valid local supply site');const b=await f.building('local_solar',a,{live:true,budget:8000000});f.record.building_id=b.details.building_id;await f.finish();
