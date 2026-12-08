import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('central-metro-green-industry-office-pilot');
const bounds={min_x:-920,max_x:-888,min_z:-484,max_z:-412};
const before={city:(await q('get_city_summary')).data,audit:(await q('get_live_city_audit')).data};
const preview=await f.mutate('full_native_depth_industry_quote','preview_live_green_redevelopment',{...bounds,source_zone:'Industrial',target_zone:'Office'});
console.log(JSON.stringify({preview}));if(preview.plan.affected_buildings.length>4)throw new Error('Smaller industry pilot required');
const result=await f.mutate('native_polluting_industry_to_office','apply_live_green_redevelopment',{quote_id:preview.quote_id,allow_occupied:true});
await writeFile('artifacts/verification/central-industry-office-pilot.json',JSON.stringify({at:new Date().toISOString(),bounds,before,preview,result,zones:(await q('get_zone_cells',bounds)).data},null,2));await f.finish();console.log(JSON.stringify({result}));
