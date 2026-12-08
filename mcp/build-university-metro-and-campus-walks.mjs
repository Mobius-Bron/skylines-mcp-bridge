import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const flow=await Workflow.open('university-metro-and-campus-walk-network');
for(const[label,args]of[
 ['civic_north_south',{prefab:'Pedestrian Pavement',start_x:-2000,start_z:-176,end_x:-2000,end_z:-304}],
 ['civic_cross_south',{prefab:'Pedestrian Pavement',start_x:-2000,start_z:-288,end_x:-2064,end_z:-288}],
]){try{const p=await flow.mutate(label+'_survey','preview_live_network',args);console.log(JSON.stringify({label,preview:p}));if(p.state==='preview_ready')await flow.network(label,args,{live:true});}catch(e){console.log(JSON.stringify({label,error:e.message}));}}
const station=await flow.building('university_station',{prefab:'Metro Entrance',x:-2360,z:-96,angle:180},{live:true,budget:1500000});
console.log(JSON.stringify({university_station:station.details.building_id}));
for(const[id,label,bounds]of[[18465,'west',{min_x:-1370,min_z:-460,max_x:-1270,max_z:-380}],[station.details.building_id,'university',{min_x:-2410,min_z:-140,max_x:-2310,max_z:-60}]]){
 const b=(await queryGame('get_buildings',{...bounds,limit:100})).data.items.find(x=>x.building_id===id);console.log(JSON.stringify({label,station:b}));
}
await flow.finish();
