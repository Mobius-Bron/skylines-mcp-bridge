import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';import{surveyBuildings}from'./city-survey.mjs';
const b=(await surveyBuildings()).data.items,assets=JSON.parse(await readFile('artifacts/verification/loaded-building-assets.json','utf8')),byName=new Map(assets.map(a=>[a.name,a]));
const industrial=b.filter(b=>byName.get(b.prefab)?.service==='Industrial').sort((a,b)=>Math.hypot(a.position.x+1320,a.position.z+416)-Math.hypot(b.position.x+1320,b.position.z+416));
const facilities=[];for(const x of b.filter(x=>x.prefab==='Landfill Site')){let r=(await q('get_live_facility_status',{building_id:x.building_id})).data;facilities.push({id:x.building_id,p:x.position,problems:x.problems,waste:r.waste,vehicles:r.own_vehicle_count});}
const a=(await q('get_live_city_audit')).data,city=(await q('get_city_summary')).data,s=(await q('get_city_services')).data;
await writeFile('artifacts/verification/green-next-actions-survey.json',JSON.stringify({at:new Date().toISOString(),buildings:b,industrial,facilities,audit:a,city,services:s},null,2));
console.log(JSON.stringify({city,audit:a,services:s,landfills:facilities,industrial:industrial.slice(0,8).map(x=>({...x,asset:byName.get(x.prefab)}))}));
