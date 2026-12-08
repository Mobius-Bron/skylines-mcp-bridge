import{queryGame as q}from'./bridge-client.mjs';import{readFile}from'node:fs/promises';
console.log(JSON.stringify({anchors:(await q('get_network_nodes',{min_x:475,min_z:490,max_x:485,max_z:750,filter:'Road',limit:100})).data}));
const all=JSON.parse(await readFile('artifacts/verification/loaded-building-assets.json','utf8'));console.log(JSON.stringify({cargo:all.filter(x=>/Cargo|Station/.test(x.name)&&x.service==='PublicTransport')}));
console.log(JSON.stringify({monument_progress:(await q('get_live_progression_conditions',{filter:'Transport Tower',limit:10})).data}));
