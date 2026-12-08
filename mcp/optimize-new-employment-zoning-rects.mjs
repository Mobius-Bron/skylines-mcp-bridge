import{readFile,writeFile}from'node:fs/promises';
const path='artifacts/verification/user-housing-additional-green-employment-plan.json',p=JSON.parse(await readFile(path,'utf8')),base=JSON.parse(await readFile('artifacts/verification/user-expanded-housing-industry-office-baseline.json','utf8'));
const allowed=new Map(p.selected.flatMap(b=>b.points.map(x=>[[x.x.toFixed(2),x.z.toFixed(2)].join(':'),b.zone]))),source=base.zones.filter(c=>c.zone==='Unzoned').map(c=>({x:c.position.x,z:c.position.z,key:[c.position.x.toFixed(2),c.position.z.toFixed(2)].join(':')}));
const safe=(b,z)=>!source.some(x=>x.x>=b.min_x&&x.x<=b.max_x&&x.z>=b.min_z&&x.z<=b.max_z&&allowed.get(x.key)!==z);
const groups=new Map();for(const r of p.rects){const k=[r.zone,r.bounds.min_x.toFixed(2),r.bounds.max_x.toFixed(2)].join(':');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
const merged=[],dropped=[];for(const a of groups.values()){a.sort((a,b)=>a.bounds.min_z-b.bounds.min_z);let cur;for(const r of a){if(!safe(r.bounds,r.zone)){dropped.push(r);continue;}if(!cur){cur=structuredClone(r);continue;}const candidate={...cur.bounds,max_z:r.bounds.max_z};if(Math.abs(r.bounds.min_z-cur.bounds.max_z-1.6)<.15&&safe(candidate,r.zone))cur.bounds=candidate;else{merged.push(cur);cur=structuredClone(r);}}if(cur)merged.push(cur);}
p.optimized_rects=merged;p.dropped_unsafe_strips=dropped;p.optimized_at=new Date().toISOString();await writeFile(path,JSON.stringify(p,null,2));console.log(JSON.stringify({before:p.rects.length,after:merged.length,dropped:dropped.length,planned:p.counts}));

