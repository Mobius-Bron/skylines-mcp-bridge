import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const r=(await q('get_networks',{min_x:-1450,max_x:-800,min_z:-850,max_z:-300,limit:1000})).data;if(r.truncated)throw new Error('Road scout incomplete');await writeFile('artifacts/verification/cottage-office-bus18-road-scout.json',JSON.stringify(r,null,2));console.log(JSON.stringify(r.items.filter(s=>/Road/.test(s.prefab)&&!/Highway|Tunnel|Bridge|Elevated|Slope/.test(s.prefab)).map(s=>({id:s.segment_id,prefab:s.prefab,s:s.start,e:s.end,sn:s.start_node,en:s.end_node}))));

