import{queryGame as q}from'./bridge-client.mjs';import{writeFile,readFile}from'node:fs/promises';
const report={at:new Date().toISOString(),city:(await q('get_city_summary')).data,tiles:(await q('get_live_tiles')).data,guardian:(await q('get_live_milestone_state')).data,prefabs:[]};
for(const name of['Harbor','Cargo Harbor','Nuclear Power Plant','Airport'])report.prefabs.push((await q('get_live_prefab',{name})).data);
await writeFile('artifacts/verification/native-48000-coastal-unlocks.json',JSON.stringify(report,null,2));
const obs=JSON.parse(await readFile('artifacts/verification/real-repaired-pavement-use-observation.json','utf8'));const counts={};for(const item of obs.samples[0].items){const n=item.current_prefab??'null';counts[n]=(counts[n]??0)+1;}
console.log(JSON.stringify({city:report.city,coast:report.tiles.items.find(t=>t.x===0&&t.z===2),guardian:report.guardian,prefabs:report.prefabs.map(p=>({name:p.name,owned:p.owned_content_available,unlocked:p.unlocked,cost:p.construction_cost_raw/100,placement:p.placement,subbuildings:p.subbuilding_count})),pedestrian_current_prefab_histogram:counts,example_characters:obs.samples[0].items.slice(0,3)}));
