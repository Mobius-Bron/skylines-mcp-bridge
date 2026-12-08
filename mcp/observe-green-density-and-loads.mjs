import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const samples=[];for(let i=0;i<6;i++){
 const loads=(await q('get_live_transit_loads')).data;
 const buildings=(await q('get_buildings',{min_x:-1352,min_z:-456,max_x:-1280,max_z:-408,limit:100})).data;
 samples.push({at:new Date().toISOString(),loads,buildings,city:(await q('get_city_summary')).data});
 await writeFile('artifacts/verification/green-density-natural-growth-and-loads.json',JSON.stringify(samples,null,2));
 console.log(JSON.stringify({sample:i,pop:samples.at(-1).city.population,rebuilt:buildings.items.map(b=>({id:b.building_id,name:b.prefab,flags:b.flags,problems:b.problems})),lines:loads.lines.map(l=>({id:l.line_id,on:l.onboard,cap:l.capacity,wait:l.waiting}))}));
 if(i<5)await new Promise(r=>setTimeout(r,10000));
}
