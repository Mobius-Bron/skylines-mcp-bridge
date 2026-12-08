import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('complete-six-solar-park-and-oil-standby');
const b=await f.building('solar6',{prefab:'Solar Power Plant',x:-2440,z:-1216,angle:180},{live:true,budget:8000000});
let s;for(let i=0;i<15;i++){s=(await q('get_live_facility_status',{building_id:b.details.building_id})).data;if(s.flags.includes('Active')&&s.problems==='None')break;await new Promise(r=>setTimeout(r,1000));}if(!s.flags.includes('Active')||s.problems!=='None')throw new Error('Solar 6 not active');
const serv=(await q('get_city_services')).data;if(serv.electricity_consumption>672000*.75)throw new Error('Insufficient conservative solar-only night margin');
console.log(JSON.stringify({solar6:s,pre_standby_demand:serv.electricity_consumption,conservative_six_solar_night:672000}));
await f.mutate('oil_native_standby','set_live_facility_enabled',{building_id:14496,enabled:false});f.record.conservative_night_capacity=672000;f.record.solar6_id=b.details.building_id;await f.finish();
