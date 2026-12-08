import{queryGame as q}from'./bridge-client.mjs';import{surveyBuildings}from'./city-survey.mjs';
for(const name of['Solar Power Plant','Nuclear Power Plant','Advanced Wind Turbine'])console.log(JSON.stringify({prefab:(await q('get_live_prefab',{name})).data}));
console.log(JSON.stringify({policies:(await q('get_live_policies')).data}));
const b=(await surveyBuildings()).data.items;console.log(JSON.stringify({problems:b.filter(x=>x.problems!=='None').map(x=>({id:x.building_id,prefab:x.prefab,position:x.position,problems:x.problems})),summary:(await q('get_city_summary')).data}));
for(const x of b.filter(x=>x.problems.includes('Water')))console.log(JSON.stringify({building_id:x.building_id,utilities:(await q('sample_utilities',{x:x.position.x,z:x.position.z})).data}));
