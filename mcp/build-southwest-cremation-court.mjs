import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('southgate-southwest-local-cremation-court');
await f.network('short_public_access',{prefab:'Basic Road',start_x:-2760,start_z:-2200,end_x:-2820,end_z:-2200},{live:true});
await f.building('southwest_crematory',{prefab:'Crematory',x:-2796,z:-2224,angle:0},{live:true,budget:2500000});
await f.finish();
