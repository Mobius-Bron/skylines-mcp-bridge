import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('university-neighborhood-local-services');
for(const[label,prefab,x,z]of[
 ['clinic','medicalclinicEU',-2520,-744],['fire','firehouse_EU',-2440,-744],['police','police_station_EU',-2320,-744],['primary','Elementary_School_EU',-2220,-744],
]){const a={prefab,x,z,angle:0};const p=await f.mutate(label+'_check','preview_live_building',a);if(p.state==='preview_ready')await f.building(label,a,{live:true,budget:2000000});else console.log(JSON.stringify({label,preview:p}));}
await f.finish();
