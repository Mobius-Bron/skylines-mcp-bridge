import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('metro-green-density-first-expansion');
const areas=[['oldtown_west',{min_x:56,max_x:128,min_z:508,max_z:540}],['oldtown_east',{min_x:128,max_x:192,min_z:508,max_z:540}],['west_station_north',{min_x:-1352,max_x:-1256,min_z:-392,max_z:-360}]];
const report={at:new Date().toISOString(),before:(await q('get_city_summary')).data,areas:[]};
for(const[name,bounds]of areas){let preview;try{preview=await f.mutate(name+'_quote','preview_live_green_redevelopment',{...bounds,source_zone:'ResidentialLow',target_zone:'ResidentialHigh'});}catch(e){if(f.record.steps[name+'_quote']?.operation?.state!=='failed')throw e;report.areas.push({name,bounds,rejected:e.message});continue;}
 const result=await f.mutate(name+'_native_apply','apply_live_green_redevelopment',{quote_id:preview.quote_id,allow_occupied:true});report.areas.push({name,bounds,preview,result});console.log(JSON.stringify({name,result}));
}
await writeFile('artifacts/verification/metro-green-density-first-expansion.json',JSON.stringify(report,null,2));await f.finish();
