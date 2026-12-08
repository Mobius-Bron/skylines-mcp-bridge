import{readFile}from'node:fs/promises';
const samples=JSON.parse(await readFile('artifacts/verification/green-density-natural-growth-and-loads.json','utf8'));
const tr=JSON.parse(await readFile('artifacts/verification/green-transition-transport-now.json','utf8')).data.items;
for(const id of[48,140,30,42,100,124,164,166,207]){const a=samples.map(s=>s.loads.lines.find(l=>l.line_id===id)).filter(Boolean);let l=a.at(-1),line=tr.find(l=>l.line_id===id);console.log(JSON.stringify({id,name:l.name,samples:a.length,on_min:Math.min(...a.map(l=>l.onboard)),on_max:Math.max(...a.map(l=>l.onboard)),cap:l.capacity,wait_min:Math.min(...a.map(l=>l.waiting)),wait_max:Math.max(...a.map(l=>l.waiting)),stops:l.stops.map((s,i)=>({...s,p:line?.stops[i]?.position}))}));}
