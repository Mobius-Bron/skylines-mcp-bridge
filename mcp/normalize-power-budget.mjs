import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const s=(await queryGame('get_city_services')).data;
if(s.electricity_capacity<240000)throw new Error('New firm generation is not yet operating');
const flow=await Workflow.open('normalize-electricity-after-oil-startup');
for(const night of[false,true])await flow.mutate('budget_'+night,'set_service_budget',{service:'Electricity',budget:100,night});
await flow.finish();console.log(JSON.stringify({electricity_budget:100,native_output_recheck_required:true}));
