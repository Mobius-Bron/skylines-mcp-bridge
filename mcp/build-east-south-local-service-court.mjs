import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('east-office-south-local-service-court');
await f.network('south_civic_axis',{prefab:'Basic Road',start_x:1160,start_z:-200,end_x:1160,end_z:-400},{live:true});
await f.network('south_civic_west',{prefab:'Basic Road',start_x:1160,start_z:-400,end_x:960,end_z:-400},{live:true});
await f.network('south_civic_east',{prefab:'Basic Road',start_x:1160,start_z:-400,end_x:1360,end_z:-400},{live:true});
await f.network('water_axis',{prefab:'Water Pipe',start_x:1160,start_z:-200,end_x:1160,end_z:-400},{live:true});
await f.network('water_west',{prefab:'Water Pipe',start_x:1160,start_z:-400,end_x:960,end_z:-400},{live:true});
await f.network('water_east',{prefab:'Water Pipe',start_x:1160,start_z:-400,end_x:1360,end_z:-400},{live:true});
for(const[label,prefab,x,z,angle,budget]of[['clinic','medicalclinicEU',1040,-376,180,1000000],['primary','Elementary_School_EU',1040,-424,0,1000000],['park','JapaneseGarden',1240,-424,0,250000],['crematory','Crematory',1240,-376,180,2500000]]){
 const a={prefab,x,z,angle};let p;try{p=await f.mutate(label+'_check','preview_live_building',a);}catch(e){console.log(JSON.stringify({label,error:e.message}));continue;}console.log(JSON.stringify({label,p}));if(p.state==='preview_ready')await f.building(label,a,{live:true,budget});
}await f.finish();
