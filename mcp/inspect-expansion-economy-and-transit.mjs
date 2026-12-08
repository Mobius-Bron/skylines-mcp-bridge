import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const e=(await q('get_economy')).data,t=(await q('get_live_transport')).data.items.filter(x=>x.complete&&!x.flags.includes('Temporary'));
const out={at:new Date().toISOString(),economy:e,transport:t};await writeFile('artifacts/verification/economy-and-transit-after-expansion.json',JSON.stringify(out,null,2));console.log(JSON.stringify({economy:e,transport:t.map(x=>({id:x.line_id,name:x.name,vehicles:x.vehicles,budget:x.budget,riders:x.resident_passengers_native_average,length:x.length}))}));
