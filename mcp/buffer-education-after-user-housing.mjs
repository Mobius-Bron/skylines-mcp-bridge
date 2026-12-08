import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('user-housing-primary-education-capacity-buffer'),before=(await q('get_live_city_metrics')).data,changes=[];
if(before.primary_eligible>before.primary_capacity*.85)for(const night of[false,true])changes.push(await f.mutate(night?'night':'day','set_service_budget',{service:'Education',budget:110,night}));
await new Promise(r=>setTimeout(r,1500));const after=(await q('get_live_city_metrics')).data;await writeFile('artifacts/verification/user-housing-education-capacity-buffer.json',JSON.stringify({at:new Date().toISOString(),before,changes,after,note:'Normal110% education budget, in response to real primary eligibility approaching capacity. Physical schools are planned separately; reassess operating budget after completion.'},null,2));await f.finish();console.log(JSON.stringify({before,after}));

