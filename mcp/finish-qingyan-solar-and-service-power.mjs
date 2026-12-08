import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const f=await Workflow.open('qingyan-civic-tower-local-solar-and-metro');const built=f.record.built;if(!built?.tower||!built?.metro)throw new Error('Inspect prior permanent services');
if((await q('get_city_summary')).data.forced_paused)throw new Error('Preserve modal pause');await f.mutate('power_layout_pause','set_simulation',{paused:true,speed:3});
try{
 const b=await f.building('solar_adjusted_anchor',{prefab:'Solar Power Plant',x:1040,z:-2280,angle:180},{live:true,budget:8000000});built.solar=b.details;f.record.built=built;await f.persist();
 const edges=[['west_perpendicular_source',[880,-2264],[960,-2264]],['source_north_approach',[960,-2264],[960,-2204]],['north_west_backbone',[960,-2204],[920,-2204]],['north_solar',[960,-2204],[built.solar.position.x,-2204]],['north_school',[built.solar.position.x,-2204],[1200,-2204]],['north_metro',[1200,-2204],[1256,-2204]],
 ['left_0',[920,-2204],[920,-2360]],['left_1',[920,-2360],[920,-2440]],['left_access_span',[920,-2440],[920,-2520]],['left_2',[920,-2520],[920,-2576]],['left_second_access_span',[920,-2576],[920,-2656]],['left_3',[920,-2656],[920,-2760]],['left_south',[920,-2760],[920,-2860]]];
 const sx=[920,built.fire.position.x,built.clinic.position.x,1136,built.police.position.x,1280].sort((a,b)=>a-b);for(let i=0;i<sx.length-1;i++)edges.push(['south_'+i,[sx[i],-2860],[sx[i+1],-2860]]);
 edges.push(['cultural_feed_approach',[1136,-2860],[1136,-2840]],['cultural_clear_street_span',[1136,-2840],[1136,-2760]],['cultural_feed_north',[1136,-2760],[1136,-2716]],['tower_rear',[1136,-2716],[1040,-2716]],['library_rear',[1136,-2716],[1200,-2716]]);
 for(const[label,a,b]of edges)await f.network('power_'+label,{prefab:'Power Line',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});
 for(const role of['primary','metro']){const b=built[role],p=(await q('get_live_prefab',{name:b.prefab})).data,rad=b.angle*Math.PI/180,end={x:b.position.x+Math.sin(rad)*(p.length*4+12),z:b.position.z-Math.cos(rad)*(p.length*4+12)};await f.network(role+'_rear_feed',{prefab:'Power Line',start_x:b.position.x,start_z:-2204,end_x:end.x,end_z:end.z},{live:true});built[role].feed=end;}
 const registry=JSON.parse(await readFile('artifacts/critical-power-feeds.json','utf8'));if(registry.session_id!==f.record.session_id)throw new Error('Foreign registry');
 for(const role of['primary','metro','fire','clinic','police','library','tower']){const b=built[role],end=b.feed??{x:b.position.x,z:['library','tower'].includes(role)?-2716:-2860};registry.feeds=registry.feeds.filter(r=>r.id!==b.building_id);registry.feeds.push({id:b.building_id,prefab:b.prefab,x:b.position.x,z:b.position.z,end_x:end.x,end_z:end.z});}
 registry.updated_at=new Date().toISOString();await writeFile('artifacts/critical-power-feeds.json',JSON.stringify(registry,null,2));
}finally{await f.mutate('power_layout_resume','set_simulation',{paused:false,speed:3});}
f.record.built=built;await f.finish();console.log(JSON.stringify(built));
