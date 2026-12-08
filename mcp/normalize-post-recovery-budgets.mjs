import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const a=(await q('get_live_city_audit')).data;if(a.waiting_dead>100||a.burial_capacity-a.buried<3000)throw new Error('Keep emergency medical capacity until backlog and storage recover');
for(const building_id of[28402,33616,31798]){const b=(await q('get_live_facility_status',{building_id})).data;if(!b.flags.includes('Active')||b.problems!=='None')throw new Error('All three solar plants must be active before budget normalization');}
const f=await Workflow.open('normalize-after-deathcare-and-clean-power-recovery');
for(const night of[false,true]){
 await f.mutate('electricity_'+night,'set_service_budget',{service:'Electricity',budget:100,night});
 await f.mutate('healthcare_'+night,'set_service_budget',{service:'HealthCare',budget:125,night});
}await f.finish();console.log(JSON.stringify({waiting_dead:a.waiting_dead,burial_spare:a.burial_capacity-a.buried,electricity_budget:100,healthcare_budget:125}));
