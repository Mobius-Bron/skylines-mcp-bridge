import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('north-bay-walk-to-campus-first-four-blocks');
const d=await f.mutate('district_clear_existing_campus_border','create_live_district',{name:'北湾学园住区',min_x:-2340,min_z:40,max_x:-1800,max_z:420});
for(const policy of['FreeTransport','RecreationBoost'])await f.mutate('northbay_policy_'+policy,'set_live_policy',{district_id:d.district_id,policy,enabled:true});
f.record.reconciliation={at:new Date().toISOString(),note:'Original district bound overlapped the existing campus at z=-20; failed preview retained, northern painted bound leaves an explicit gap.'};await f.finish();console.log(JSON.stringify({district:d,city:(await q('get_city_summary')).data}));
