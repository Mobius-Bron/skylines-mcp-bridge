import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile,readFile}from'node:fs/promises';
const infra=JSON.parse(await readFile('artifacts/workflows/chengtai-highway-separated-ten-block-infrastructure.json','utf8'));if(infra.state!=='completed')throw new Error('Infrastructure not complete');
const f=await Workflow.open('chengtai-civic-metro-landmark-site-plan');
const sites=[
['metro','Metro Entrance',480,-1256,0],['primary','Elementary_School_EU',144,-1204,180],['highschool','highschool_EU',144,-1276,0],
['clinic','medicalclinicEU',104,-1136,90],['fire','firehouse_EU',264,-1352,90],['police','police_station_EU',264,-1280,90],
['library','Library 01',424,-1352,90],['industry_statue','Statue of Industry',632,-1272,0],['garden','Regular Park',632,-1368,180],
['child_health','Child Health Center 01',264,-1160,90],['eldercare','Eldercare 01',376,-1160,270],
['water_west','Water Tower',136,-948,0],['water_east','Water Tower',200,-948,0],['cremation','Crematory',696,-1120,270]
],results=[];
for(const[role,prefab,x,z,angle]of sites){let info;try{info=(await q('get_live_prefab',{name:prefab})).data;}catch(e){results.push({role,args:{prefab,x,z,angle},error:e.message});continue;}
try{const preview=await f.mutate(role,'preview_live_building',{prefab,x,z,angle});results.push({role,args:{prefab,x,z,angle},cost:info.construction_cost_raw,width:info.width,length:info.length,preview});}catch(e){if(f.record.steps[role]?.operation?.state!=='failed')throw e;results.push({role,args:{prefab,x,z,angle},cost:info.construction_cost_raw,width:info.width,length:info.length,error:f.record.steps[role].operation.error});}}
await writeFile('artifacts/verification/chengtai-civic-site-plan.json',JSON.stringify({at:new Date().toISOString(),session_id:f.record.session_id,results},null,2));await f.finish();console.log(JSON.stringify(results.map(r=>({role:r.role,prefab:r.args.prefab,state:r.preview?.state,error:r.error,errors:r.preview?.native_errors,w:r.width,l:r.length,details:r.preview?.details}))));

