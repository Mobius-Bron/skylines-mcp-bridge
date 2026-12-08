import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('south-clinic-corner-electricity-terminal');
const a={prefab:'Power Line',start_x:1036,start_z:-344,end_x:1052,end_z:-352};const p=await f.mutate('corner_check','preview_live_network',a);console.log(JSON.stringify(p));if(p.state==='preview_ready')await f.network('corner',a,{live:true});await f.finish();
