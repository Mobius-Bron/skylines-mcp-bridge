import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const f=await Workflow.open('west-coast-local-clean-power-and-south-access');
for(const[label,a,b]of[['south_approach',[-2900,-200],[-2920,-360]],['utility_street',[-2920,-360],[-2920,-760]]]){
 await f.network('road_'+label,{prefab:'Basic Road',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});
}
for(const[label,a,b]of[['wide_angle_spur',[-2900,-200],[-2980,-300]],['return_to_utility_street',[-2980,-300],[-2920,-360]],['utility_street_feed',[-2920,-360],[-2920,-760]]])await f.network('water_'+label,{prefab:'Water Pipe',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});
let solar;for(const[i,z]of[-640,-560,-700].entries()){
 const args={prefab:'Solar Power Plant',x:-2960,z,angle:270};const p=await f.mutate('solar_site_'+i,'preview_live_building',args);console.log(JSON.stringify({solar_site:i,preview:p}));if(p.state!=='preview_ready')continue;solar=(await f.building('solar_selected_'+i,args,{live:true,budget:8000000})).details;break;
}if(!solar)throw new Error('Inspect normal solar site');f.record.solar=solar;await f.persist();
const harbor=(await q('get_buildings',{min_x:-3160,min_z:-80,max_x:-2940,max_z:180,limit:100})).data.items.find(b=>b.building_id===8778);if(!harbor)throw new Error('Cargo harbor absent');const rad=harbor.angle*Math.PI/180,t={x:Math.cos(rad),z:Math.sin(rad)},back={x:-Math.sin(rad),z:Math.cos(rad)},side={x:harbor.position.x+t.x*72,z:harbor.position.z+t.z*72},land={x:side.x+back.x*80,z:side.z+back.z*80};
const p=(await q('get_live_prefab',{name:solar.prefab})).data,srad=solar.angle*Math.PI/180,root={x:solar.position.x+Math.sin(srad)*(p.length*4+12),z:solar.position.z-Math.cos(srad)*(p.length*4+12)};
const closeFeed={x:harbor.position.x+back.x*56,z:harbor.position.z+back.z*56};
for(const[label,a,b]of[['plant_backbone',[root.x,root.z],[-3100,-300]],['harbor_landward',[-3100,-300],[land.x,land.z]],['harbor_close_landward_feed',[land.x,land.z],[closeFeed.x,closeFeed.z]]])await f.network('power_'+label,{prefab:'Power Line',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});
const registry=JSON.parse(await readFile('artifacts/critical-power-feeds.json','utf8'));if(registry.session_id!==f.record.session_id)throw new Error('Foreign registry');registry.feeds=registry.feeds.filter(x=>x.id!==8778);registry.feeds.push({id:8778,prefab:harbor.prefab,x:harbor.position.x,z:harbor.position.z,end_x:closeFeed.x,end_z:closeFeed.z});registry.updated_at=new Date().toISOString();await writeFile('artifacts/critical-power-feeds.json',JSON.stringify(registry,null,2));
f.record.harbor_power_end=closeFeed;await f.finish();console.log(JSON.stringify({solar,harbor_power_end:closeFeed}));
