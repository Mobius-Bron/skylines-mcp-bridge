import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const b=(await q('get_buildings',{min_x:-400,min_z:-450,max_x:400,max_z:450,limit:500})).data.items;
const n=(await q('get_networks',{min_x:-400,min_z:-450,max_x:400,max_z:450,limit:1000})).data;
const p=(await q('get_live_prefab',{name:'Water Treatment Plant'})).data;
const plants=b.filter(b=>[41413,12717].includes(b.building_id));
await writeFile('artifacts/verification/treatment-pair-connection-survey.json',JSON.stringify({plants,networks:n,prefab:p},null,2));
console.log(JSON.stringify({plants,networks:n.items.filter(s=>/Water Pipe|Power Line|Road/.test(s.prefab)).map(s=>({id:s.segment_id,p:s.prefab,a:s.start,b:s.end,an:s.start_node,bn:s.end_node})),prefab:p}));
