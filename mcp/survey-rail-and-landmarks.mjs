import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks,surveyBuildings}from'./city-survey.mjs';import{readFile,writeFile}from'node:fs/promises';
const all=JSON.parse(await readFile('artifacts/verification/loaded-building-assets.json','utf8'));
const assets=all.filter(x=>x.service==='Monument'||/Train Station|Cargo Train|Regular Park|Expensive Park|Industry Park|Transport Park|10thAnniversary/.test(x.name));
const results=[];for(const item of assets){try{const p=(await q('get_live_prefab',{name:item.name})).data;results.push({...item,...p});}catch(e){results.push({...item,error:e.message});}}
const world=(await surveyNetworks({min_x:-8600,min_z:-8600,max_x:8600,max_z:8600})).data;
const rails=world.items.filter(x=>/Train|Rail/.test(x.prefab));
const problems=(await surveyBuildings()).data.items.filter(x=>x.problems!=='None');
await writeFile('artifacts/verification/rail-and-landmarks-survey.json',JSON.stringify({at:new Date().toISOString(),assets:results,rails,world_survey_regions:world.survey_regions,problems},null,2));
console.log(JSON.stringify({unlocked_assets:results.filter(x=>x.unlocked),rail_segments:rails.length,rail_sample:rails.filter(x=>[x.start,x.end].some(p=>Math.abs(p.x)<3000&&Math.abs(p.z)<3000)),damaged_poles:problems.filter(x=>x.prefab==='Electricity Pole'),world_survey_regions:world.survey_regions}));
