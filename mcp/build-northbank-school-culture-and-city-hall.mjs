import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const f=await Workflow.open('northbank-school-library-child-clinic-city-hall');const c=(await q('get_city_summary')).data;if(c.forced_paused)throw new Error('Preserve modal pause');
await f.mutate('layout_pause','set_simulation',{paused:true,speed:3});const built={};
try{
 for(const[label,prefab,x,z,angle,budget]of[['child','Child Health Center 01',-1648,344,180,1800000],['library','Library 01',-1504,360,180,2200000],['clinic','medicalclinicEU',-1304,344,180,1000000],['primary','Elementary_School_EU',-1104,348,180,1000000],['city_hall','city_hall',-1300,104,0,2000000],['civic_garden','Regular Park',-1504,104,0,100000]]){
  const args={prefab,x,z,angle};const p=await f.mutate(label+'_check','preview_live_building',args);console.log(JSON.stringify({label,preview:p}));if(p.state!=='preview_ready')continue;const b=await f.building(label,args,{live:true,budget});built[label]=b.details;
 }
 f.record.facilities=built;await f.persist();for(const role of['child','library','clinic','primary','city_hall','civic_garden'])if(!built[role])throw new Error('Native site adjustment needed: '+role);
 const libraryX=built.library.position.x;
 const edges=[['north_source',[-1760,360],[-1760,416]],['north_child',[-1760,416],[built.child.position.x,416]],['north_library_arch',[built.child.position.x,416],[libraryX,448]],['north_clinic',[libraryX,448],[built.clinic.position.x,416]],['north_school',[built.clinic.position.x,416],[built.primary.position.x,416]],['south_source',[-1840,80],[-1840,40]],['south_garden_approach',[-1840,40],[built.civic_garden.position.x,40]],['south_hall',[built.civic_garden.position.x,40],[built.city_hall.position.x,40]]];
 for(const[label,a,b]of edges)await f.network('power_'+label,{prefab:'Power Line',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});
 const feeds=[];
 for(const[role,b]of Object.entries(built)){
  const p=(await q('get_live_prefab',{name:b.prefab})).data,rad=b.angle*Math.PI/180,end={x:b.position.x+Math.sin(rad)*(p.length*4+12),z:b.position.z-Math.cos(rad)*(p.length*4+12)},source={x:b.position.x,z:role==='library'?448:['city_hall','civic_garden'].includes(role)?40:416};
  await f.network(role+'_rear_feed',{prefab:'Power Line',start_x:source.x,start_z:source.z,end_x:end.x,end_z:end.z},{live:true});feeds.push({id:b.building_id,prefab:b.prefab,x:b.position.x,z:b.position.z,end_x:end.x,end_z:end.z});
 }
 const registry=JSON.parse(await readFile('artifacts/critical-power-feeds.json','utf8'));if(registry.session_id!==f.record.session_id)throw new Error('Foreign registry');for(const p of feeds){registry.feeds=registry.feeds.filter(x=>x.id!==p.id);registry.feeds.push(p);}registry.updated_at=new Date().toISOString();await writeFile('artifacts/critical-power-feeds.json',JSON.stringify(registry,null,2));
}finally{await f.mutate('resume','set_simulation',{paused:false,speed:3});}
await f.finish();console.log(JSON.stringify(built));
