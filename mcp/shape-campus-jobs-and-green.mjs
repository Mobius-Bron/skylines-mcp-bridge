import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('campus-local-offices-and-station-garden');
console.log(JSON.stringify({zoned:await f.mutate('west_offices','paint_zones',{min_x:-2598,min_z:-692,max_x:-2570,max_z:-348,zone:'Office'})}));
const a={prefab:'Japanese Garden',x:-2500,z:-296,angle:180};let p;try{p=await f.mutate('park_check','preview_live_building',a);if(p.state==='preview_ready')await f.building('park',a,{live:true,budget:1000000});else console.log(JSON.stringify(p));}catch(e){console.log(JSON.stringify({park_error:e.message}));}
await f.finish();
