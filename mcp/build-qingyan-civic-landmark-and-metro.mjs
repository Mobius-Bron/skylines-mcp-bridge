import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('qingyan-civic-tower-local-solar-and-metro');const c=(await q('get_city_summary')).data;if(c.paused||c.forced_paused)throw new Error('Preserve existing pause');
await f.mutate('pause_layout','set_simulation',{paused:true,speed:3});const built={};
try{
 for(const[label,prefab,x,z,angle,budget]of[
  ['solar','Solar Power Plant',1040,-2264,180,8000000],['primary','Elementary_School_EU',1200,-2292,180,1000000],['metro','Metro Entrance',1260,-2304,180,1500000],
  ['fire','Fire_Station_EU',1000,-2828,0,6000000],['clinic','medicalclinicEU',1088,-2824,0,1000000],['police','Police Headquarters EU',1192,-2828,0,6000000],
  ['library','Library 01',1200,-2760,180,2200000],['tower','High Interest Tower',1040,-2760,180,12500000]
 ]){
  const args={prefab,x,z,angle};try{const p=await f.mutate(label+'_check','preview_live_building',args);console.log(JSON.stringify({label,preview:p}));if(p.state==='preview_ready'){const b=await f.building(label,args,{live:true,budget});built[label]=b.details;}}catch(e){console.log(JSON.stringify({label,error:e.message}));}
 }
 f.record.built=built;await f.persist();
 for(const role of['solar','primary','metro','fire','clinic','police','library','tower'])if(!built[role])throw new Error('Native siting adjustment still needed: '+role);
}finally{await f.mutate('resume','set_simulation',{paused:false,speed:3});}
await f.finish();console.log(JSON.stringify(built));
