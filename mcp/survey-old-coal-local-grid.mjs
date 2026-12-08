import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';import{surveyBuildings}from'./city-survey.mjs';
const n=(await q('get_network_nodes',{min_x:-500,min_z:-1000,max_x:500,max_z:-400,filter:'Power Line',limit:500})).data;
const samples=[];for(const p of n.items)samples.push({...p,utility:(await q('sample_utilities',{x:p.position.x,z:p.position.z})).data});
const buildings=(await surveyBuildings()).data.items.filter(b=>(b.position.x>-300&&b.position.x<300&&b.position.z< -400&&b.position.z> -1100)||(/Crematory|Cemetery/.test(b.prefab)));
await writeFile('artifacts/verification/old-coal-retirement-local-survey.json',JSON.stringify({samples,buildings},null,2));console.log(JSON.stringify({samples,buildings}));
