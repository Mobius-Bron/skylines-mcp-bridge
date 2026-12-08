import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const infra=JSON.parse(await readFile('artifacts/workflows/chengtai-highway-separated-ten-block-infrastructure.json','utf8'));if(infra.state!=='completed')throw new Error('Infrastructure required');
const plan=JSON.parse(await readFile('artifacts/verification/chengtai-civic-site-plan.json','utf8'));if(plan.results.some(r=>r.preview?.state!=='preview_ready'))throw new Error('All native sites required');
if(plan.results.reduce((n,p)=>n+p.preview.cost_raw,0)>30000000)throw new Error('Civic batch over300k');
const f=await Workflow.open('chengtai-transit-civic-landmark-and-water-reserve');if(plan.session_id!==f.record.session_id)throw new Error('Different session');
f.record.facilities??={};await f.persist();
for(const p of plan.results){const built=await f.building(p.role,p.args,{live:true,budget:p.preview.cost_raw});f.record.facilities[p.role]=built.details;await f.persist();await f.mutate(p.role+'_pending_utility_off','set_live_facility_enabled',{building_id:built.details.building_id,enabled:false});}
await writeFile('artifacts/verification/chengtai-civic-buildings-native-built.json',JSON.stringify({at:new Date().toISOString(),facilities:f.record.facilities,note:'Fourteen normally built public facilities disabled pending actual water/power commissioning, before any private zoning. Native growth, vehicles and services require observation.'},null,2));await f.finish();console.log(JSON.stringify(f.record.facilities));

