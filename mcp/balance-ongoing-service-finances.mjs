import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('stable-service-finance-and-fossil-standby');const s=(await q('get_city_services')).data;if(s.electricity_consumption>784000*.8)throw new Error('Insufficient conservative seven-solar night reserve');
for(const building_id of[18051,20154])await f.mutate('coal_standby_'+building_id,'set_live_facility_enabled',{building_id,enabled:false});
for(const service of['Commercial','Industrial','Office'])await f.mutate('tax_'+service,'set_tax_rate',{service,rate:12});await f.finish();console.log(JSON.stringify({coal_standby:[18051,20154],nonresidential_tax:12,residential_tax:11,conservative_solar_night:784000,pre_demand:s.electricity_consumption}));
console.log(JSON.stringify((await q('get_live_policies')).data.items.filter(p=>p.name==='LightningRods')));
