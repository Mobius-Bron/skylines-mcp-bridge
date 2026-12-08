import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('northbay-regional-hospital-child-and-elder-care');
for(const[label,prefab,x,z,angle,budget]of[['regional_hospital','hospital_EU',-1856,240,90,6500000],['eldercare','Eldercare 01',-1980,344,180,2200000],['child_health','Child Health Center 01',-2256,344,180,1800000]]){
 const a={prefab,x,z,angle};let p;try{p=await f.mutate(label+'_check','preview_live_building',a);}catch(e){console.log(JSON.stringify({label,error:e.message}));continue;}console.log(JSON.stringify({label,p}));if(p.state==='preview_ready')await f.building(label,a,{live:true,budget});
}await f.finish();
