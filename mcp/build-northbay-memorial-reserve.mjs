import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('northbay-memorial-reserve-and-safe-access');
await f.network('northwest_diagonal_access',{prefab:'Basic Road',start_x:-2280,start_z:320,end_x:-2360,end_z:400},{live:true});
await f.network('memorial_avenue',{prefab:'Basic Road',start_x:-2360,start_z:400,end_x:-2360,end_z:560},{live:true});
await f.building('new_memorial_reserve',{prefab:'Cemetery',x:-2336,z:480,angle:90},{live:true,budget:800000});
await f.finish();
