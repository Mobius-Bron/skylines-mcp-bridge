import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile,copyFile}from'node:fs/promises';
const target='PowerToThePeople',file='artifacts/tax-campaign.json';
if((await q('get_achievements')).data.items.some(x=>x.id===target&&x.achieved))throw new Error('Native tax achievement already earned');
const city=(await q('get_city_summary')).data;if(city.money_display<500000)throw new Error('Require at least 500000 cash for a real one-year resident tax-relief campaign');
let old;try{old=JSON.parse(await readFile(file,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
if(old?.state==='active')throw new Error('An existing tax campaign is active');
if(old)await copyFile(file,'artifacts/tax-campaign-previous-'+Date.now()+'.json');
const f=await Workflow.open('residential-tax-relief-native-achievement');
const r={session_id:f.record.session_id,managed_by:'tax-watcher',state:'preparing',started_at:new Date().toISOString(),started_game_time:city.game_time,target_achievement:target,residential_rate:7,industrial_rate:12,restore_rates:{Residential:11,Industrial:11},restore_industrial_rate:11,cash_safety_floor:150000,samples:[]};
await writeFile(file,JSON.stringify(r,null,2));let error;
try{
 await f.mutate('industry_12','set_tax_rate',{service:'Industrial',rate:12});await f.mutate('resident_7','set_tax_rate',{service:'Residential',rate:7});
 r.state='active';await writeFile(file,JSON.stringify(r,null,2));
 const deadline=Date.now()+3600000;let lastAchievement=0;
 while(Date.now()<deadline){
  await new Promise(x=>setTimeout(x,10000));const c=(await q('get_city_summary')).data,e=(await q('get_economy')).data;
  if((await q('get_game_status')).meta.session_id!==r.session_id)throw new Error('City session changed');
  const s={at:new Date().toISOString(),game_time:c.game_time,population:c.population,cash:c.money_display,net:e.cash_delta_display};r.samples.push(s);console.log(JSON.stringify(s));
  if(Date.now()-lastAchievement>30000){lastAchievement=Date.now();if((await q('get_achievements')).data.items.some(x=>x.id===target&&x.achieved)){r.state='completed_native_achievement';break;}}
  if(c.money_display<r.cash_safety_floor&&e.cash_delta_display<0){r.state='stopped_for_budget';break;}
  await writeFile(file,JSON.stringify(r,null,2));
 }
 if(r.state==='active')r.state='stopped_timeout';
}catch(e){error=e;r.state='stopped_error';r.error=e.message;}
finally{
 for(const[service,rate]of Object.entries(r.restore_rates))await f.mutate('restore_'+service,'set_tax_rate',{service,rate});
 r.finished_at=new Date().toISOString();r.finished_game_time=(await q('get_city_summary')).data.game_time;r.rates_restored=true;await writeFile(file,JSON.stringify(r,null,2));await f.finish();
}
console.log(JSON.stringify({state:r.state,rates_restored:true,target_achievement:target,report:file}));if(error)throw error;
