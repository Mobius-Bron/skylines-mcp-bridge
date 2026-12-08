import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const proposal=JSON.parse(await readFile('artifacts/verification/next-green-density-preview-only-proposal.json','utf8'));
const f=await Workflow.open('approved-twelve-home-metro-green-updates');
const allowed=new Map(proposal.areas.flatMap(a=>a.plan.affected_buildings).map(b=>[b.building_id,b]));
const report={at:new Date().toISOString(),authorization:'User 2026-12-08 instructed continuing the long-term goal after the concrete 12-building proposal. Execute only the listed identities, maximum4 per stage,165 assigned resident records overall.',before:(await q('get_city_summary')).data,areas:[],residents:0,removed:0,cells:0};
for(const[ai,area]of proposal.areas.entries()){
 const label='area_'+ai;let preview;
 try{preview=await f.mutate(label+'_fresh_quote','preview_live_green_redevelopment',{...area.bounds,source_zone:'ResidentialLow',target_zone:'ResidentialHigh'});}catch(e){if(f.record.steps[label+'_fresh_quote']?.operation?.state!=='failed')throw e;report.areas.push({index:ai,state:'native_rejected_unchanged',error:f.record.steps[label+'_fresh_quote'].operation.error});continue;}
 const p=preview.plan;
 if(p.affected_buildings.length>4||p.affected_buildings.some(b=>{const old=allowed.get(b.building_id);return!old||Math.hypot(b.x-old.x,b.z-old.z)>.25;})||report.residents+p.home_assigned_citizen_records>165){report.areas.push({index:ai,state:'skipped_changed_scope',plan:p});continue;}
 const result=await f.mutate(label+'_native_apply','apply_live_green_redevelopment',{quote_id:preview.quote_id,allow_occupied:true});
 report.residents+=p.home_assigned_citizen_records;report.removed+=result.removed_buildings.length;report.cells+=result.changed_cells;
 const entry={index:ai,bounds:area.bounds,preview,result,observations:[]};report.areas.push(entry);
 for(let j=0;j<2;j++){await new Promise(r=>setTimeout(r,10000));entry.observations.push({at:new Date().toISOString(),buildings:(await q('get_buildings',{...area.bounds,limit:100})).data,city:(await q('get_city_summary')).data});await writeFile('artifacts/verification/approved-twelve-home-metro-green-updates.json',JSON.stringify(report,null,2));}
 console.log(JSON.stringify({area:ai,removed:result.removed_buildings.length,changed:result.changed_cells,residents:p.home_assigned_citizen_records,rebuilt:entry.observations.at(-1).buildings.items.map(b=>({id:b.building_id,prefab:b.prefab,flags:b.flags,problems:b.problems})),population:entry.observations.at(-1).city.population}));
}
report.after=(await q('get_city_summary')).data;await writeFile('artifacts/verification/approved-twelve-home-metro-green-updates.json',JSON.stringify(report,null,2));await f.finish();console.log(JSON.stringify({state:'completed',removed:report.removed,residents:report.residents,cells:report.cells}));

