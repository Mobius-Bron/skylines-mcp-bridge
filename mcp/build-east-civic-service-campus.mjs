import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('east-office-service-upgrade-civic-campus');
await f.network('civic_link',{prefab:'Basic Road',start_x:960,start_z:636,end_x:960,end_z:820},{live:true});
await f.network('civic_street',{prefab:'Basic Road',start_x:960,start_z:820,end_x:1160,end_z:820},{live:true});
for(const[label,prefab,x,z,angle,budget]of[
 ['clinic','medicalclinicEU',1040,660,180,1000000],['primary','Elementary_School_EU',1280,660,180,1000000],['high_school','highschool_EU',1020,796,0,2400000],['civic_park','Regular Park',1120,796,0,100000],['crematory','Crematory',1120,844,180,2500000],
]){const a={prefab,x,z,angle};let p;try{p=await f.mutate(label+'_check','preview_live_building',a);}catch(e){console.log(JSON.stringify({label,error:e.message}));continue;}console.log(JSON.stringify({label,p}));if(p.state==='preview_ready')await f.building(label,a,{live:true,budget});}
await f.network('water_civic_link',{prefab:'Water Pipe',start_x:960,start_z:636,end_x:960,end_z:820},{live:true});
await f.network('water_civic_street',{prefab:'Water Pipe',start_x:960,start_z:820,end_x:1160,end_z:820},{live:true});
await f.network('green_walking_link',{prefab:'Pedestrian Pavement',start_x:1120,start_z:652,end_x:1120,end_z:732},{live:true});
await f.finish();
