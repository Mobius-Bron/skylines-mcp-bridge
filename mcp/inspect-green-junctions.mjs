import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const rows=[];for(const id of[18683,22135,15392])rows.push((await q('get_live_road_priority',{segment_id:id})).data);
await writeFile('artifacts/verification/green-junction-priority-survey.json',JSON.stringify(rows,null,2));console.log(JSON.stringify(rows));
const density=JSON.parse(await readFile('artifacts/verification/metro-green-density-first-expansion.json','utf8'));console.log(JSON.stringify({density_areas:density.areas.map(a=>({name:a.name,rejected:a.rejected,changed:a.result?.changed_cells}))}));
