import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const bounds={min_x:820,min_z:-2780,max_x:2000,max_z:-1750};const buildings=(await q('get_buildings',{...bounds,limit:500})).data,networks=(await q('get_networks',{...bounds,limit:1000})).data,samples=[];
for(const x of[1040,1440,1840])for(const z of[-1840,-2000,-2300,-2600])samples.push({x,z,...(await q('sample_terrain',{x,z})).data});
const solar=(await q('get_live_prefab',{name:'Solar Power Plant'})).data,city=(await q('get_city_summary')).data;
const report={at:new Date().toISOString(),city,buildings,networks,samples,solar};await writeFile('artifacts/verification/east-ridge-clean-employment-site-survey.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({city,samples,solar:{width:solar.width,length:solar.length},buildings:buildings.items.map(b=>({id:b.building_id,prefab:b.prefab,position:b.position})),networks:networks.items.filter(s=>!/Bus Line|Metro Line|Water Pipe/.test(s.prefab)).map(s=>({id:s.segment_id,p:s.prefab,a:s.start,b:s.end}))}));
for(const id of[41413,12717]){const r=(await q('get_live_facility_status',{building_id:id})).data;console.log(JSON.stringify({plant:r.building_id,flags:r.flags,problems:r.problems,status:r.status}));}
console.log(JSON.stringify({services:(await q('get_city_services')).data}));
