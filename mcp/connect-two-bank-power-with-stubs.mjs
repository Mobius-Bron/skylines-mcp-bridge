import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';
const flow=await Workflow.open('two-bank-power-perpendicular-stubs');
const routes=[
 ['east_stub',{prefab:'Power Line',start_x:192,start_z:240,start_node:16147,end_x:192,end_z:160}],
 ['river_span',{prefab:'Power Line',start_x:192,start_z:160,end_x:-360,end_z:-140}],
 ['west_stub',{prefab:'Power Line',start_x:-360,start_z:-140,end_x:-360,end_z:-220,end_node:16328}],
];let accepted=true,total=0;
for(const[label,args]of routes){const p=await flow.mutate(label+'_survey','preview_live_network',args);console.log(JSON.stringify({label,preview:p}));accepted&&=p.state==='preview_ready';total+=p.cost_raw??0;}
if(accepted&&total<=400000){
 for(const[label,args]of routes)await flow.network(label,args,{live:true,budget:400000});
 const graph=new Map();for(const s of (await surveyNetworks()).data.items.filter(s=>s.prefab==='Power Line'))for(const[a,b]of[[s.start_node,s.end_node],[s.end_node,s.start_node]]){if(!graph.has(a))graph.set(a,new Set());graph.get(a).add(b);}
 const queue=[16147],seen=new Set(queue);while(queue.length){for(const n of graph.get(queue.shift())??[])if(!seen.has(n)){seen.add(n);queue.push(n);}}
 if(!seen.has(16328))throw new Error('Electric network path missing after construction');console.log(JSON.stringify({state:'two_bank_power_path_verified',cost_raw:total}));
}else console.log(JSON.stringify({state:'not_built',total_preview_cost:total}));
await flow.finish();
