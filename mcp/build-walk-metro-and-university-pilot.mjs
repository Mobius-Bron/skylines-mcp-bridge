import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const flow=await Workflow.open('walk-metro-and-university-first-pilot');
for(const[label,args]of[
 ['green_crossing',{prefab:'Pedestrian Pavement',start_x:-2000,start_z:-256,end_x:-2064,end_z:-256}],
 ['green_crossing_twelve',{prefab:'Pedestrian Pavement',start_x:-1996,start_z:-256,end_x:-2068,end_z:-256}],
 ['green_axis',{prefab:'Pedestrian Pavement',start_x:-2000,start_z:-176,end_x:-2000,end_z:-304}],
]){try{const p=await flow.mutate(label+'_survey','preview_live_network',args);console.log(JSON.stringify({label,preview:p}));if(p.state==='preview_ready'){await flow.network(label,args,{live:true});break;}}catch(e){console.log(JSON.stringify({label,error:e.message}));}}
await flow.building('old_metro',{prefab:'Metro Entrance',x:104,z:548,angle:0},{live:true,budget:1500000});
const m=(await queryGame('get_buildings',{min_x:50,min_z:500,max_x:150,max_z:590,limit:100})).data.items.filter(x=>x.prefab==='Metro Entrance');console.log(JSON.stringify({metro_stations:m}));
await flow.network('university_approach',{prefab:'Small 4 Lane Road',start_x:-2080,start_z:-160,start_node:12155,end_x:-2160,end_z:-120},{live:true});
await flow.network('university_boulevard',{prefab:'Small 4 Lane Road',start_x:-2160,start_z:-120,end_x:-2560,end_z:-120},{live:true});
await flow.network('university_water',{prefab:'Water Pipe',start_x:-2200,start_z:-80,start_node:26233,end_x:-2560,end_z:-120},{live:true});
await flow.network('university_power_stub',{prefab:'Power Line',start_x:-2182,start_z:-80,start_node:11248,end_x:-2182,end_z:-20},{live:true});
await flow.network('university_power_north',{prefab:'Power Line',start_x:-2182,start_z:-20,end_x:-2620,end_z:-20},{live:true});
await flow.network('university_power_west',{prefab:'Power Line',start_x:-2620,start_z:-20,end_x:-2620,end_z:-280},{live:true});
await flow.network('university_power_back',{prefab:'Power Line',start_x:-2620,start_z:-280,end_x:-2220,end_z:-280},{live:true});
await flow.building('university',{prefab:'University_EU',x:-2320,z:-144,angle:0},{live:true,budget:10000000});
await flow.finish();
