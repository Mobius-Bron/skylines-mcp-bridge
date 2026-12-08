import{queryGame as q}from'./bridge-client.mjs';import{surveyBuildings,surveyNetworks}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const b=(await surveyBuildings()).data.items,net=(await surveyNetworks()).data.items,terrain=[],jobs=[];
for(let z=800;z>=-2800;z-=200)for(let x=-2800;x<=2800;x+=200)jobs.push({x,z});
let next=0;async function worker(){while(next<jobs.length){const p=jobs[next++];const t=(await q('sample_terrain',p)).data;terrain.push({...p,...t});}}await Promise.all([worker(),worker()]);
const objects=b.filter(b=>!['Electricity Pole','Water Pipe Junction'].includes(b.prefab));
for(const t of terrain){t.dry=t.owned&&t.surface_y<=t.terrain_y+.5;t.nearest_building=objects.reduce((m,b)=>Math.min(m,Math.hypot(t.x-b.position.x,t.z-b.position.z)),Infinity);t.open=t.dry&&t.nearest_building>100;}
const grid=new Map(terrain.map(t=>[[t.x,t.z].join(':'),t])),candidates=[];
for(const t of terrain){const points=[];for(const dx of[0,200,400])for(const dz of[0,200,400])points.push(grid.get([t.x+dx,t.z+dz].join(':')));if(points.some(p=>!p?.open))continue;const height=Math.max(...points.map(p=>p.terrain_y))-Math.min(...points.map(p=>p.terrain_y));candidates.push({min_x:t.x,max_x:t.x+400,min_z:t.z,max_z:t.z+400,height_range:height,minimum_building_distance:Math.min(...points.map(p=>p.nearest_building))});}
candidates.sort((a,b)=>a.height_range-b.height_range);
let ascii='x=-2800..2800,step200; rows z=800..-2800. #existing building within100m, .=open dry, ~=water, space=unowned\n';for(let z=800;z>=-2800;z-=200){ascii+=String(z).padStart(5)+' ';for(let x=-2800;x<=2800;x+=200){const t=grid.get([x,z].join(':'));ascii+=!t?.owned?' ':!t.dry?'~':t.open?'.':'#';}ascii+='\n';}
await writeFile('artifacts/verification/owned-land-development-terrain-scout.json',JSON.stringify({at:new Date().toISOString(),terrain,candidates,buildings:b,networks:net},null,2));await writeFile('artifacts/verification/owned-land-development-terrain-map.txt',ascii);console.log(JSON.stringify({points:terrain.length,candidates:candidates.slice(0,15)}));console.log(ascii);

