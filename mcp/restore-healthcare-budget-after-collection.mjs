import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('deathcare-recovery-budget-return-to125'),a=(await q('get_live_city_audit')).data,c=(await q('get_city_summary')).data;
if(a.waiting_dead>Math.max(200,c.population*.004))throw new Error('Backlog not yet at recovery level');const before=(await q('get_economy')).data,changes=[];
for(const night of[false,true])changes.push(await f.mutate(night?'night':'day','set_service_budget',{service:'HealthCare',budget:125,night}));
await writeFile('artifacts/verification/deathcare-budget-return-after-recovery.json',JSON.stringify({at:new Date().toISOString(),waiting_dead:a.waiting_dead,population:c.population,before,changes,note:'Four added local crematories retained, old cemetery incoming capacity restored. Temporary150% medical/deathcare budget returns to previous125% after real backlog recovery. Continue trend monitoring; no corpse or vehicle state changes.'},null,2));await f.finish();console.log(JSON.stringify({waiting_dead:a.waiting_dead,population:c.population,budget:125}));

