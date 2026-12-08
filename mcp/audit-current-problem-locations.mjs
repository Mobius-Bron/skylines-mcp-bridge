import{queryGame as q}from'./bridge-client.mjs';import{surveyBuildings}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const all=(await surveyBuildings()).data.items,problem=all.filter(x=>x.problems!=='None'),counts={};for(const b of problem)for(const p of b.problems.split(', '))counts[p]=(counts[p]??0)+1;
const a=(await q('get_live_city_audit')).data;
console.log(JSON.stringify({counts,problems:problem.slice(0,24).map(x=>({id:x.building_id,prefab:x.prefab,p:x.position,problems:x.problems})),waiting_dead:a.waiting_dead,buried:a.buried,burial_capacity:a.burial_capacity,cremation_capacity:a.cremation_capacity,age_counts:a.age_counts,office:a.office_native,education_employment:a.education_employment_native}));
for(const building_id of[33147,26390,36334]){const s=(await q('get_live_facility_status',{building_id})).data;console.log(JSON.stringify({building_id,flags:s.flags,problems:s.problems,status:s.status,vehicles:s.own_vehicles.length}));}
await writeFile('artifacts/verification/current-problem-locations.json',JSON.stringify({at:new Date().toISOString(),counts,problem,audit:a},null,2));
