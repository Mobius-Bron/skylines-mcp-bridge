import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('southgate-memorial-garden-capacity-reserve');
await f.network('south_memorial_access',{prefab:'Basic Road',start_x:-2160,start_z:-2200,end_x:-2160,end_z:-2400},{live:true});
await f.building('memorial_garden',{prefab:'Cemetery',x:-2136,z:-2320,angle:90},{live:true,budget:800000});
await f.finish();console.log(JSON.stringify({metadata:(await q('get_live_prefab',{name:'Cemetery'})).data}));
