import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const city=(await queryGame('get_city_summary')).data;if(city.city_name!=='澄湾'||city.money_display<50000)throw new Error('Require a funded city for temporary industry incentive');
const achievement=(await queryGame('get_achievements')).data.items.find(x=>x.id==='MakeThemPay');if(achievement?.achieved)throw new Error('Tax achievement already complete; review policy separately');
const flow=await Workflow.open('industrial-tax-incentive-and-native-achievement');
await flow.mutate('resident_rate','set_tax_rate',{service:'Residential',rate:11});
await flow.mutate('industry_rate','set_tax_rate',{service:'Industrial',rate:6});
await writeFile(new URL('../artifacts/tax-campaign.json',import.meta.url),JSON.stringify({session_id:flow.record.session_id,state:'active',started_at:new Date().toISOString(),started_game_time:city.game_time,target_achievement:'MakeThemPay',residential_rate:11,industrial_rate:6,restore_industrial_rate:11},null,2),{flag:'wx'});
await flow.finish();console.log(JSON.stringify({policy:'industrial_tax_incentive',industrial_rate:6,residential_rate:11,target_achievement:'MakeThemPay',native_unlock_required:true}));
