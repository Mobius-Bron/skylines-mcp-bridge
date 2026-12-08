import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('west-metro-first-green-density-pilot');
const args={min_x:-1352,max_x:-1280,min_z:-456,max_z:-408,source_zone:'ResidentialLow',target_zone:'ResidentialHigh'};
const before=(await q('get_city_summary')).data;if(!before.paused)throw new Error('Pilot needs brief controlled planning pause');
const preview=await f.mutate('exact_occupied_pilot_quote','preview_live_green_redevelopment',args);
console.log(JSON.stringify({preview}));
if(preview.plan.affected_buildings.length>5||preview.plan.home_assigned_citizen_records>100)throw new Error('Select smaller first pilot');
const result=await f.mutate('native_occupied_pilot_rebuild','apply_live_green_redevelopment',{quote_id:preview.quote_id,allow_occupied:true});
const zones=(await q('get_zone_cells',argsBounds(args))).data;
const report={at:new Date().toISOString(),before,preview,result,zones,after:(await q('get_city_summary')).data};await writeFile('artifacts/verification/west-metro-green-density-pilot.json',JSON.stringify(report,null,2));await f.finish();console.log(JSON.stringify({result}));
function argsBounds({min_x,min_z,max_x,max_z}){return{min_x,min_z,max_x,max_z};}
