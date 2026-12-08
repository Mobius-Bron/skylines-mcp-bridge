import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyBuildings}from'./city-survey.mjs';import{readFile,writeFile}from'node:fs/promises';
if(!(await q('get_live_milestone_state')).data.guard_enabled)throw new Error('Milestone guardian is not armed');
const assets=JSON.parse(await readFile('artifacts/verification/loaded-building-assets.json','utf8')),offices=new Set(assets.filter(x=>x.service==='Office').map(x=>x.name));
const b=(await surveyBuildings()).data.items.filter(x=>offices.has(x.prefab));const selected=[];
for(const[x,z]of[[1100,300],[1250,0],[1100,-100],[-1950,-2000],[-2500,-2000],[-2580,-500]]){
 const n=b.toSorted((a,b)=>Math.hypot(a.position.x-x,a.position.z-z)-Math.hypot(b.position.x-x,b.position.z-z))[0];if(n&&!selected.some(x=>x.building_id===n.building_id))selected.push(n);
}
const results=[];for(const b of selected){const d=(await q('get_live_building_diagnostics',{building_id:b.building_id})).data;results.push({...d,position:b.position});}
await writeFile('artifacts/verification/office-upgrade-service-scores-'+Date.now()+'.json',JSON.stringify({at:new Date().toISOString(),results},null,2));
console.log(JSON.stringify({capabilities:(await q('get_live_capabilities')).meta,results}));
