import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const samples=[];for(const x of[-2480,-2280,-2080])for(const z of[160,360,560,720]){const r=(await q('sample_terrain',{x,z})).data;samples.push({x,z,...r});}
const anchors=(await q('get_network_nodes',{min_x:-2081,min_z:-161,max_x:-2079,max_z:-159,filter:'Road',limit:100})).data;
const report={at:new Date().toISOString(),samples,anchors};await writeFile('artifacts/verification/north-bay-housing-survey.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
