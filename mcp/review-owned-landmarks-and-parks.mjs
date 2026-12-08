import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const assets=JSON.parse(await readFile('artifacts/verification/loaded-building-assets.json','utf8')).filter(x=>x.service==='Monument'||/Park|Water Treatment/.test(x.name));const out=[];
for(const a of assets){try{const p=(await q('get_live_prefab',{name:a.name})).data;if(p.owned_content_available)out.push(p);}catch{}}
const conditions=(await q('get_live_progression_conditions',{filter:'Building',limit:200})).data;
await writeFile('artifacts/verification/owned-landmark-park-review008.json',JSON.stringify({at:new Date().toISOString(),assets:out,conditions},null,2));console.log(JSON.stringify({available:out.filter(a=>a.unlocked).map(x=>({name:x.name,milestone:x.milestone,cost:x.construction_cost_raw/100,ai:x.ai})),conditions}));
