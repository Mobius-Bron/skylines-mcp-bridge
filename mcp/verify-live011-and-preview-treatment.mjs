import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('live011-native-guard-and-shoreline-checks');
const before=(await q('get_city_summary')).data;const checks=[];
for(const[label,args,expected]of[
 ['reject_residential',{min_x:0,min_z:0,max_x:16,max_z:16,source_zone:'ResidentialLow',target_zone:'Office'},'Invalid source_zone'],
 ['reject_large_area',{min_x:0,min_z:0,max_x:600,max_z:16,source_zone:'Industrial',target_zone:'Office'},'BOUNDED_REZONING_AREA_REQUIRED']
]){try{await f.mutate(label,'rezone_live_vacant_cells',args);throw new Error('Guard unexpectedly allowed operation');}catch(e){if(!e.message.includes(expected))throw e;checks.push({label,expected_rejection:expected});}}
const terrain=[];for(const[x,z]of[[80,200],[80,140],[100,320],[20,260],[-80,-200],[-80,-360]]){
 const args={prefab:'Water Treatment Plant',x,z,angle:270};
 try{const p=await f.mutate('treatment_'+terrain.length,'preview_live_building',args);terrain.push({args,preview:p});}catch(e){terrain.push({args,rejected:e.message});}
}
f.record.checks=checks;f.record.treatment_candidates=terrain;f.record.before=before;f.record.after=(await q('get_city_summary')).data;await f.finish();
const audit=(await q('get_live_city_audit')).data;await writeFile('artifacts/verification/live011-guard-and-treatment-previews.json',JSON.stringify({checks,before,after:f.record.after,candidates:terrain,player:audit.player_native,effective_workplace:audit.effective_workplace_demand},null,2));
console.log(JSON.stringify({checks,population_unchanged:before.population===f.record.after.population,money_unchanged:before.money_raw===f.record.after.money_raw,candidates:terrain,player:audit.player_native,effective_workplace:audit.effective_workplace_demand}));
