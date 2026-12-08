import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const samples=[];for(const x of[-800,-400,0,400,800])for(const z of[-1200,-1600,-2000,-2400]){const s=(await q('sample_terrain',{x,z})).data;samples.push({x,z,...s,dry:s.surface_y-s.terrain_y<.25});}
const networks=(await q('get_networks',{min_x:-960,min_z:-2880,max_x:960,max_z:-960,limit:1000})).data;
const tiles=(await q('get_live_tiles')).data;
await writeFile('artifacts/verification/southern-map-tile-development-survey.json',JSON.stringify({at:new Date().toISOString(),samples,networks,tiles},null,2));console.log(JSON.stringify({samples,original_networks:networks.items.filter(x=>/Highway|Train.*Track/.test(x.prefab)),tiles}));
