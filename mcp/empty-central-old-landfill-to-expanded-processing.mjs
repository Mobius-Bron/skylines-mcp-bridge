import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('central-old-landfill-legacy-stock-native-emptying');
const s=(await q('get_live_facility_status',{building_id:44665})).data;if(s.prefab!=='Landfill Site')throw new Error('Landfill changed');console.log(JSON.stringify({before:s.status,result:await f.mutate('normal_emptying','set_live_landfill_emptying',{building_id:44665,emptying:true})}));await f.finish();
