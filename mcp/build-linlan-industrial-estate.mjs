import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const city=(await queryGame('get_city_summary')).data;if(city.money_display<60000)throw new Error('Require industrial-estate funds');
const flow=await Workflow.open('linlan-south-industrial-estate');
await flow.network('interchange_link',{prefab:'Small 4 Lane Road',start_x:-1420,start_z:-940,start_node:23237,end_x:-1420,end_z:-1000},{live:true});
for(const[label,start_z,end_z]of[['spine_north',-1000,-1120],['spine_south',-1120,-1240]])await flow.network(label,{prefab:'Small 4 Lane Road',start_x:-1420,start_z,end_x:-1420,end_z},{live:true});
for(const z of[-1000,-1120,-1240])for(const[a,b]of[[-1420,-1300],[-1300,-1180],[-1420,-1540],[-1540,-1660]])await flow.network('row_'+(-z)+'_'+(-a)+'_'+(-b),{prefab:'Small 4 Lane Road',start_x:a,start_z:z,end_x:b,end_z:z},{live:true});
for(const x of[-1180,-1300,-1540,-1660])for(const[a,b]of[[-1000,-1120],[-1120,-1240]])await flow.network('column_'+(-x)+'_'+(-a),{prefab:'Small 4 Lane Road',start_x:x,start_z:a,end_x:x,end_z:b},{live:true});
await flow.network('water_source',{prefab:'Water Pipe',start_x:-1120,start_z:-880,end_x:-1420,end_z:-1000},{live:true});
await flow.network('water_spine',{prefab:'Water Pipe',start_x:-1420,start_z:-1000,end_x:-1420,end_z:-1240},{live:true});
// The diagonal supply enters the top junction from the northeast, so an eastward
// branch there was rejected as too close to the incoming pipe. Feed east columns
// from the southern junction; retain the rejected preview in the operation record.
for(const[a,b]of[[-1420,-1540],[-1540,-1660]])await flow.network('water_top_'+(-a)+'_'+(-b),{prefab:'Water Pipe',start_x:a,start_z:-1000,end_x:b,end_z:-1000},{live:true});
for(const[a,b]of[[-1420,-1300],[-1300,-1180]])await flow.network('water_bottom_'+(-a)+'_'+(-b),{prefab:'Water Pipe',start_x:a,start_z:-1240,end_x:b,end_z:-1240},{live:true});
for(const x of[-1180,-1300,-1540,-1660])await flow.network('water_column_'+(-x),{prefab:'Water Pipe',start_x:x,start_z:x>-1420?-1240:-1000,end_x:x,end_z:x>-1420?-1000:-1240},{live:true});
for(const[label,start_x,start_z,end_x,end_z]of[
 ['power_north_stub',-1660,-700,-1660,-752],['power_highway_span',-1660,-752,-1660,-832],
 ['power_south_drop',-1660,-832,-1720,-960],['power_buffer',-1720,-960,-1720,-980],
 ['power_north_west',-1720,-980,-1460,-980],['power_road_span',-1460,-980,-1380,-980],['power_west',-1720,-980,-1720,-1280],
 ['power_south',-1720,-1280,-1120,-1280],['power_east',-1120,-1280,-1120,-1040],['east_terminal',-1120,-1040,-1160,-1040],
])await flow.network(label,{prefab:'Power Line',start_x,start_z,end_x,end_z},{live:true});
await flow.building('fire',{prefab:'firehouse_EU',x:-1380,z:-1024,angle:0},{live:true,budget:1200000});
await flow.building('police',{prefab:'police_station_EU',x:-1332,z:-1024,angle:0},{live:true,budget:1200000});
const r=await flow.mutate('industry','paint_zones',{min_x:-1700,min_z:-1280,max_x:-1140,max_z:-1008,zone:'Industrial'});console.log(JSON.stringify({changed_industrial_cells:r.changed_cells}));
console.log(JSON.stringify(await flow.mutate('district','create_live_district',{name:'林岚产业园',min_x:-1720,min_z:-1300,max_x:-1100,max_z:-980})));
await flow.finish();
