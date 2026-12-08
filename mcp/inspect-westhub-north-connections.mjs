import{readFile}from'node:fs/promises';import{queryGame as q}from'./bridge-client.mjs';
const d=JSON.parse(await readFile('artifacts/verification/city-planning-surface-current.json','utf8'));const b=d.buildings.find(b=>b.building_id===18465);
const roads=d.networks.filter(s=>/Road/.test(s.prefab)&&[s.start,s.end].some(p=>p.x>-1800&&p.x<-900&&p.z>-500&&p.z<160));
console.log(JSON.stringify({metro:b,roads:roads.map(s=>({id:s.segment_id,p:s.prefab,a:s.start,b:s.end,an:s.start_node,bn:s.end_node})),city:(await q('get_city_summary')).data}));
