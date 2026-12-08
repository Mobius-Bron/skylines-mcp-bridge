import{queryGame as q}from'./bridge-client.mjs';
import{writeFile}from'node:fs/promises';
const calls=[['passenger_station','get_live_facility_status',{building_id:36334}],['office_sample','get_live_building_diagnostics',{building_id:10124}],['office_garden','get_live_facility_status',{building_id:6623}],['conditions','get_live_progression_conditions',{filter:'',limit:200}],['bus_four','get_live_line_paths',{line_id:207}],['milestone','get_live_milestone_state',{}]];
for(const[label,tool,args]of calls){try{const r=(await q(tool,args)).data;await writeFile('artifacts/verification/unlock-review-'+label+'.json',JSON.stringify(r,null,2));console.log(JSON.stringify({label,data:label==='conditions'?r:r},null,2));}catch(e){console.log(JSON.stringify({label,error:e.message}));}}
