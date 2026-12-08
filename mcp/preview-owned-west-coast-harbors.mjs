import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('owned-west-coast-native-harbor-site-previews'),sites=[[-3120,-100],[-3200,-160],[-3280,-240],[-3360,-320],[-3440,-400],[-3040,40]],results=[];
for(const prefab of['Cargo Harbor','Harbor'])for(const[x,z]of sites){const args={prefab,x,z,angle:270};try{const p=await f.mutate('site_'+results.length,'preview_live_building',args);results.push({args,preview:p});}catch(e){results.push({args,rejected:e.message});}}
const buildings=(await q('get_buildings',{min_x:-3520,min_z:-680,max_x:-2880,max_z:200,limit:500})).data;
await writeFile('artifacts/verification/owned-west-coast-harbor-previews.json',JSON.stringify({at:new Date().toISOString(),results,buildings},null,2));f.record.results=results;await f.finish();console.log(JSON.stringify({sites:results,scenery:buildings.items.map(b=>({id:b.building_id,prefab:b.prefab,position:b.position}))}));
