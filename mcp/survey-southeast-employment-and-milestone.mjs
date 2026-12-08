import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const samples=[];for(const x of[1640,1840,2040,2360,2560,2780])for(const z of[-1040,-1240,-1440,-1640]){const s=(await q('sample_terrain',{x,z})).data;samples.push({x,z,...s,dry:s.surface_y-s.terrain_y<.25});}
const networks=(await q('get_networks',{min_x:960,min_z:-2880,max_x:2880,max_z:-960,limit:1000})).data;
const tiles=(await q('get_live_tiles')).data,progress=(await q('get_progression')).data;
const out={at:new Date().toISOString(),samples,networks,tiles,progress};await writeFile('artifacts/verification/southeast-tile-employment-corridors-and-unlocks.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({samples,corridors:networks.items.filter(s=>/Highway|Train.*Track/.test(s.prefab)).map(s=>({id:s.segment_id,prefab:s.prefab,a:s.start,b:s.end})),truncated:networks.truncated,tile:tiles.items.find(t=>t.x===3&&t.z===1),milestones:progress.milestones.filter(m=>!m.unlocked).slice(0,5)}));
