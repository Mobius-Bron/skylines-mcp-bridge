import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('west-campus-cremation-parcel-survey');
for(const[x,z,angle]of[[-2312,-144,0],[-2296,-344,0],[-2384,-240,270],[-2040,-504,0],[-1800,-136,180]]){const a={prefab:'Crematory',x,z,angle};try{const p=await f.mutate('candidate_'+x+'_'+z,'preview_live_building',a);console.log(JSON.stringify({a,p}));if(p.state==='preview_ready'){await f.building('first_crematory',a,{live:true,budget:2500000});await f.finish();break;}}catch(e){console.log(JSON.stringify({a,error:e.message}));}}
console.log(JSON.stringify({fire:(await q('get_live_facility_status',{building_id:3048})).data.problems,audit:(await q('get_live_city_audit')).data.waiting_dead}));
