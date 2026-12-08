import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const audit=JSON.parse(await readFile('artifacts/verification/pedestrian-connectivity-audit.json','utf8')),working=new Set(audit.components.filter(c=>c.through).flatMap(c=>c.segments)),regions=[['east_offices',{min_x:920,min_z:-240,max_x:1420,max_z:440}],['southgate_business',{min_x:-2200,min_z:-2250,max_x:-1760,max_z:-1950}],['northbank',{min_x:-1740,min_z:64,max_x:-960,max_z:400}]],samples=[];
for(let i=0;i<8;i++){
 for(const[name,bounds]of regions){const r=(await q('get_live_pedestrian_activity',{...bounds,limit:200})).data,actual=r.items.filter(c=>c.physically_on_pavement&&working.has(c.current_segment)),routes=r.items.filter(c=>c.route_pavement_segments.some(id=>working.has(id)));samples.push({at:new Date().toISOString(),region:name,...r,physically_on_repaired_paths:actual.length,routes_using_repaired_paths:routes.length});}
 if(i<7)await new Promise(r=>setTimeout(r,2000));
}
await writeFile('artifacts/verification/real-repaired-pavement-use-observation.json',JSON.stringify({at:new Date().toISOString(),working_segments:[...working],samples},null,2));
console.log(JSON.stringify({peak:regions.map(([region])=>({region,active:Math.max(...samples.filter(s=>s.region===region).map(s=>s.active_characters_in_bounds)),on_repaired:Math.max(...samples.filter(s=>s.region===region).map(s=>s.physically_on_repaired_paths)),routes:Math.max(...samples.filter(s=>s.region===region).map(s=>s.routes_using_repaired_paths))})),city:(await q('get_city_summary')).data}));
