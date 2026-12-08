import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const city=(await queryGame('get_city_summary')).data;if(city.money_display<110000)throw new Error('Require funded academic-neighborhood budget');
const flow=await Workflow.open('northwest-academic-neighborhood');
await flow.network('boulevard',{prefab:'Small 4 Lane Road',start_x:-1600,start_z:-160,start_node:4902,end_x:-2080,end_z:-160},{live:true});
// Use the boulevard's real 96-metre nodes rather than assuming a 160-metre split.
const xs=[-1696,-1792,-1888,-1984,-2080],zs=[-160,-320,-480,-640];
for(const x of xs)for(let i=0;i<3;i++)await flow.network('column_'+(-x)+'_'+i,{prefab:'Small 4 Lane Road',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});
for(const z of zs.slice(1))for(let i=0;i<xs.length-1;i++)await flow.network('row_'+(-z)+'_'+i,{prefab:'Small 4 Lane Road',start_x:xs[i],start_z:z,end_x:xs[i+1],end_z:z},{live:true});
await flow.network('water_campus_header',{prefab:'Water Pipe',start_x:-1740,start_z:-100,start_node:18456,end_x:-2080,end_z:-100},{live:true});
await flow.network('water_west',{prefab:'Water Pipe',start_x:-2080,start_z:-100,end_x:-2080,end_z:-640},{live:true});
for(let i=xs.length-1;i>0;i--)await flow.network('water_south_'+i,{prefab:'Water Pipe',start_x:xs[i],start_z:-640,end_x:xs[i-1],end_z:-640},{live:true});
for(const x of xs.slice(0,-1))await flow.network('water_column_'+(-x),{prefab:'Water Pipe',start_x:x,start_z:-640,end_x:x,end_z:-160},{live:true});
await flow.network('power_campus_stub',{prefab:'Power Line',start_x:-1722,start_z:-100,start_node:20322,end_x:-1722,end_z:-20},{live:true});
await flow.network('power_campus_north',{prefab:'Power Line',start_x:-1722,start_z:-20,end_x:-2120,end_z:-20},{live:true});
for(const[label,x,z]of[['cemetery',-1920,-68],['primary',-2040,-92]]){
 const nodes=(await queryGame('get_network_nodes',{min_x:x-85,min_z:-25,max_x:x+85,max_z:-15,filter:'Power Line',limit:100})).data.items;
 const n=nodes.sort((a,b)=>Math.abs(a.position.x-x)-Math.abs(b.position.x-x))[0];if(!n)throw new Error('Campus power source missing');
 await flow.network(label+'_power_drop',{prefab:'Power Line',start_x:n.position.x,start_z:n.position.z,start_node:n.node_id,end_x:n.position.x,end_z:z},{live:true});
 if(Math.abs(n.position.x-x)>8)await flow.network(label+'_power_terminal',{prefab:'Power Line',start_x:n.position.x,start_z:z,end_x:x,end_z:z},{live:true});
}
await flow.network('power_neighborhood_south',{prefab:'Power Line',start_x:-1660,start_z:-700,start_node:28258,end_x:-2140,end_z:-680},{live:true});
await flow.network('power_neighborhood_west',{prefab:'Power Line',start_x:-2140,start_z:-680,end_x:-2140,end_z:-100},{live:true});
await flow.network('power_neighborhood_close',{prefab:'Power Line',start_x:-2140,start_z:-100,end_x:-2120,end_z:-20},{live:true});
for(const[label,prefab,x,z,angle,budget]of[
 ['high_school','highschool_EU',-1800,-136,180,2400000],['cemetery','Cemetery',-1920,-136,180,800000],
 ['primary','Elementary_School_EU',-2040,-136,180,1000000],['campus_garden','JapaneseGarden',-1988,-136,180,250000],
 ['clinic','medicalclinicEU',-2040,-184,0,1000000],['fire_inner','firehouse_EU',-1940,-184,0,1200000],['police','police_station_EU',-1912,-260,90,1200000],
])await flow.building(label,{prefab,x,z,angle},{live:true,budget});
for(const[label,bounds]of[
 ['east_homes',{min_x:-1888,min_z:-688,max_x:-1704,max_z:-168}],
 ['west_south_homes',{min_x:-2120,min_z:-688,max_x:-1888,max_z:-328}],
 ['west_north_outer',{min_x:-2116,min_z:-312,max_x:-2092,max_z:-168}],
]){const r=await flow.mutate(label,'paint_zones',{...bounds,zone:'ResidentialLow'});console.log(JSON.stringify({label,changed_cells:r.changed_cells}));}
console.log(JSON.stringify(await flow.mutate('district','create_live_district',{name:'青岚学园',min_x:-2160,min_z:-700,max_x:-1680,max_z:-20})));
await flow.finish();
