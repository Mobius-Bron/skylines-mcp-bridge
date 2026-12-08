import{queryGame as q}from'./bridge-client.mjs';import{Workflow}from'./workflow.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('completed-landfill-emptying-return-to-collection');
const p=(await q('get_live_facility_status',{building_id:23753})).data;const all=[];for(const building_id of[30652,19100,24209,23450]){const s=(await q('get_live_facility_status',{building_id})).data;all.push(s);}
console.log(JSON.stringify({landfill:p,plants:all.map(s=>({id:s.building_id,buffer:s.garbage_buffer,flags:s.flags,problems:s.problems,status:s.status,vehicles:s.own_vehicle_count}))}));
if(p.flags.includes('Emptying')||p.problems.includes('EmptyingFinished'))console.log(JSON.stringify(await f.mutate('restore_native_collection','set_live_landfill_emptying',{building_id:23753,emptying:false})));await f.finish();
const meta=(await q('get_live_prefab',{name:'Combustion Plant'})).data;await writeFile('artifacts/verification/garbage-collection-recovery-baseline.json',JSON.stringify({at:new Date().toISOString(),landfill:p,plants:all,meta},null,2));console.log(JSON.stringify({meta}));
