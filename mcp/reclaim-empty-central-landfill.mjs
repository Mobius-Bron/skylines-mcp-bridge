import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const f=await Workflow.open('reclaim-native-empty-central-landfill-48007'),status=(await q('get_live_facility_status',{building_id:48007})).data;
if(status.prefab!=='Landfill Site'||status.waste.stored_units!==0||!status.problems.includes('EmptyingFinished'))throw new Error('Real emptying not finished');
const quote=await f.mutate('verified_empty_landfill_quote','preview_live_building_removal',{building_id:48007});
const result=await f.mutate('normal_empty_landfill_reclamation','remove_live_building',{quote_id:quote.quote_id,allow_occupied:false,allow_service_or_original:true});
const campaign=JSON.parse(await readFile('artifacts/landfill-campaign.json','utf8'));if(campaign.session_id!==f.record.session_id||campaign.building_id!==48007)throw new Error('Campaign changed');
campaign.state='completed_native_emptying_and_reclaimed';campaign.finished_at=new Date().toISOString();campaign.confirmed_empty_before_removal=status.waste;campaign.removal_result=result;
await writeFile('artifacts/landfill-campaign.json',JSON.stringify(campaign,null,2));await writeFile('artifacts/verification/central-landfill-48007-reclaimed.json',JSON.stringify({at:new Date().toISOString(),status,quote,result,note:'Eight million garbage units already transported by real trucks before normal demolition. Soil cleanup remains natural.'},null,2));await f.finish();console.log(JSON.stringify(result));

