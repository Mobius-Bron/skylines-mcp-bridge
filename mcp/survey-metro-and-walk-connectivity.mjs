import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
for(const name of['Metro Track','Metro Track Ground 01','Pedestrian Pavement'])console.log(JSON.stringify({network:(await queryGame('get_live_net_prefab',{name})).data}));
const path=(await queryGame('get_networks',{min_x:-2090,min_z:-275,max_x:-1970,max_z:-235,limit:100})).data;
console.log(JSON.stringify({walk_links:path.items.filter(s=>s.prefab.includes('Pedestrian'))}));
console.log(JSON.stringify({fire_conditions:(await queryGame('get_live_progression_conditions',{filter:'Fire',limit:100})).data}));
const flow=await Workflow.open('south-and-west-metro-station-siting');
for(const[label,x,z,angle]of[['south_fire_corner',-440,-476,180],['south_clinic_gap',-328,-524,0],['south_east_gap',-312,-524,0],['west_hub',-1320,-424,0]]){
 try{const p=await flow.mutate(label,'preview_live_building',{prefab:'Metro Entrance',x,z,angle});console.log(JSON.stringify({label,preview:p}));}catch(e){console.log(JSON.stringify({label,error:e.message}));}
}
await flow.finish();
