import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const samples=[];for(let i=0;i<8;i++){
const paths=(await q('get_live_line_paths',{line_id:140})).data,loads=(await q('get_live_transit_loads')).data;
const sample={at:new Date().toISOString(),paths,loads,city:(await q('get_city_summary')).data};samples.push(sample);await writeFile('artifacts/verification/m3-through-service-observations.json',JSON.stringify(samples,null,2));
console.log(JSON.stringify({sample:i,paths,lines:loads.lines.filter(l=>[48,62,140].includes(l.line_id)).map(l=>({id:l.line_id,on:l.onboard,cap:l.capacity,vehicles:l.vehicles.length,wait:l.waiting}))}));if(i<7)await new Promise(r=>setTimeout(r,10000));}
