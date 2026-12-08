import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('balanced-garbage-output-and-low-use-bus-fleets');
for(const night of[false,true])await f.mutate('garbage_budget_'+night,'set_service_budget',{service:'Garbage',budget:125,night});
for(const[line_id,budget]of[[192,50],[189,75],[247,75]])await f.mutate('bus_'+line_id,'set_live_line_budget',{line_id,budget});await f.finish();console.log(JSON.stringify((await q('get_economy')).data));
