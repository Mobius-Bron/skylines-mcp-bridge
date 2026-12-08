import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('campus-station-japanese-garden-and-overview');
await f.building('garden',{prefab:'JapaneseGarden',x:-2500,z:-296,angle:180},{live:true,budget:1500000});
console.log(JSON.stringify({camera_before:(await q('get_camera')).data}));
await f.mutate('overview','set_camera',{x:-1400,z:-320,angle_x:0,angle_y:70,zoom:2200});
console.log(JSON.stringify({capture:await f.mutate('capture','capture_view',{})}));
await f.finish();
const t=(await q('get_live_transport')).data.items.map(x=>({name:x.name,id:x.line_id,complete:x.complete,vehicles:x.vehicles,length:x.length,riders:x.resident_passengers_native_average}));
await writeFile('artifacts/verification/actual-transit-results.json',JSON.stringify({at:new Date().toISOString(),lines:t},null,2));console.log(JSON.stringify({lines:t}));
