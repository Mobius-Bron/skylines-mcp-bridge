import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const report={at:new Date().toISOString(),prefabs:[],sites:[]};
for(const name of['Library 01','Modern Art Museum','city_hall','ExpoCenter','High Interest Tower','cinema','Fountain of LifeDeath'])report.prefabs.push((await q('get_live_prefab',{name})).data);
const bounds={min_x:-2860,min_z:-1180,max_x:-2460,max_z:-780};report.buildings=(await q('get_buildings',{...bounds,limit:500})).data;report.networks=(await q('get_networks',{...bounds,limit:900})).data;
for(const x of[-2780,-2640,-2500])for(const z of[-940,-1060,-1160])report.sites.push({x,z,...(await q('sample_terrain',{x,z})).data});
await writeFile('artifacts/verification/campus-cultural-court-site-survey.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({prefabs:report.prefabs.map(p=>({name:p.name,width:p.width,length:p.length,unlocked:p.unlocked,cost:p.construction_cost_raw/100,sub:p.sub_buildings,placement:p.placement})),sites:report.sites,buildings:report.buildings.items.map(b=>({id:b.building_id,prefab:b.prefab,position:b.position})),networks:report.networks.items.map(s=>({id:s.segment_id,p:s.prefab,a:s.start,b:s.end}))}));
