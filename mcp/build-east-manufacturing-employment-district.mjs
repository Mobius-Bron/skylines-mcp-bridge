import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('east-manufacturing-employment-fifteen-blocks');
const originalNetwork=f.network.bind(f),originalBuilding=f.building.bind(f);
f.network=(label,args,opts)=>f.record.steps[label+'_apply']?.operation?.state==='completed'?Promise.resolve(f.record.steps[label+'_apply'].operation.result):originalNetwork(label,args,opts);
f.building=(label,args,opts)=>f.record.steps[label+'_apply']?.operation?.state==='completed'?Promise.resolve(f.record.steps[label+'_apply'].operation.result):originalBuilding(label,args,opts);
const anchor=(await q('get_network_nodes',{min_x:2020,min_z:100,max_x:2160,max_z:201,filter:'Road',limit:100})).data.items.sort((a,b)=>Math.abs(a.position.z-120)-Math.abs(b.position.z-120))[0];if(!anchor)throw new Error('Cargo access actual node missing');
await f.network('park_access_north_of_rail_ramp',{prefab:'Small 4 Lane Road',start_x:anchor.position.x,start_z:anchor.position.z,start_node:anchor.node_id,end_x:2200,end_z:200},{live:true});
await f.network('west_grid_gate_clear_of_cargo_siding',{prefab:'Small 4 Lane Road',start_x:2200,start_z:200,end_x:2240,end_z:200},{live:true});
const xs=[2240,2420,2600,2780],zs=[-400,-200,0,200,400,600];
for(const z of zs)for(let i=0;i<3;i++){if((z>=400&&i>=1)||(z===200&&i===2))continue;await f.network('road2_h_'+z+'_'+i,{prefab:'Small 4 Lane Road',start_x:xs[i],start_z:z,end_x:xs[i+1],end_z:z},{live:true});}
for(const x of xs)for(let i=0;i<5;i++){if((x===2600&&i>=3)||(x===2780&&i>=2))continue;await f.network('road2_v_'+x+'_'+i,{prefab:'Small 4 Lane Road',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});}
await f.network('water_in',{prefab:'Water Pipe',start_x:2080,start_z:-200,end_x:2240,end_z:0},{live:true});
for(const z of zs)for(let i=0;i<3;i++){if((z>=400&&i>=1)||(z===200&&i===2))continue;await f.network('water_h_'+z+'_'+i,{prefab:'Water Pipe',start_x:xs[i],start_z:z,end_x:xs[i+1],end_z:z},{live:true});}
for(const x of xs)for(let i=0;i<5;i++){if((x===2600&&i>=3)||(x===2780&&i>=2)||(x===2240&&i===1))continue;await f.network('water_v_'+x+'_'+i,{prefab:'Water Pipe',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});}
await f.network('power_south_approach',{prefab:'Power Line',start_x:2172,start_z:-200,end_x:2160,end_z:-40},{live:true});
await f.network('power_access_clear_span',{prefab:'Power Line',start_x:2160,start_z:-40,end_x:2160,end_z:40},{live:true});
await f.network('power_west_edge',{prefab:'Power Line',start_x:2160,start_z:40,end_x:2160,end_z:800},{live:true});
await f.network('power_north_west_of_highway',{prefab:'Power Line',start_x:2160,start_z:800,end_x:2340,end_z:800},{live:true});
await f.network('inner_power_seed_east',{prefab:'Power Line',start_x:2172,start_z:-320,end_x:2200,end_z:-320},{live:true});
await f.network('inner_power_seed_north',{prefab:'Power Line',start_x:2200,start_z:-320,end_x:2200,end_z:-300},{live:true});
const px=[2200,2280,2308,2380,2460,2488,2560,2640,2668,2740,2820];
for(let i=0;i<px.length-1;i++)await f.network('inner_power_'+i,{prefab:'Power Line',start_x:px[i],start_z:-300,end_x:px[i+1],end_z:-300},{live:true});
for(const[label,x]of[['tower8',2240],['tower9',2160]]){
 const b=await f.building(label,{prefab:'Water Tower',x,z:840,angle:0},{live:true,budget:350000});
 if(label==='tower8')await f.network(label+'_pipe_from_real_grid_column',{prefab:'Water Pipe',start_x:2420,start_z:600,end_x:b.details.position.x,end_z:840},{live:true});else await f.network('tower9_from_tower8_junction',{prefab:'Water Pipe',start_x:2240,start_z:840,end_x:2160,end_z:840},{live:true});
 const ns=(await q('get_network_nodes',{min_x:x-100,min_z:798,max_x:x+100,max_z:802,filter:'Power Line',limit:100})).data.items,n=ns.sort((a,b)=>Math.abs(a.position.x-x)-Math.abs(b.position.x-x))[0];if(!n)throw new Error('Research tower grid pole missing');
 await f.network(label+'_power',{prefab:'Power Line',start_x:n.position.x,start_z:n.position.z,start_node:n.node_id,end_x:x-18,end_z:840},{live:true});
}
for(const[label,prefab,x,z,angle,budget]of[
 ['metro','Metro Entrance',2400,624,180,1500000],['primary','Elementary_School_EU',2300,624,180,1000000],['high_school','highschool_EU',2264,460,90,2400000],['north_fire','firehouse_EU',2264,560,90,1200000],
 ['clinic','medicalclinicEU',2300,-424,0,1000000],['police','police_station_EU',2500,-424,0,1200000],['south_fire','firehouse_EU',2700,-424,0,1200000],['crematory','Crematory',2580,-424,0,2500000],
]){if(label==='metro')continue;const a={prefab,x,z,angle};let p;try{p=await f.mutate(label+'_check','preview_live_building',a);}catch(e){console.log(JSON.stringify({label,error:e.message}));continue;}if(p.state==='preview_ready')await f.building(label,a,{live:true,budget});else console.log(JSON.stringify({label,preview:p}));}
const metroBuilt=(await q('get_buildings',{min_x:2410,min_z:80,max_x:2460,max_z:130,limit:50})).data.items.find(b=>b.building_id===27747);if(!metroBuilt)throw new Error('Alternative metro site must exist before zoning');
const mp=(await q('get_network_nodes',{min_x:2300,min_z:798,max_x:2450,max_z:802,filter:'Power Line',limit:100})).data.items.sort((a,b)=>Math.abs(a.position.x-metroBuilt.position.x)-Math.abs(b.position.x-metroBuilt.position.x))[0];if(!mp)throw new Error('Metro feeder pole not found');
await f.network('metro_south_feeder1',{prefab:'Power Line',start_x:2460,start_z:-300,end_x:2460,end_z:-240},{live:true});
await f.network('metro_south_cross_road_minus200',{prefab:'Power Line',start_x:2460,start_z:-240,end_x:2460,end_z:-160},{live:true});
await f.network('metro_south_feeder2',{prefab:'Power Line',start_x:2460,start_z:-160,end_x:2460,end_z:-40},{live:true});
await f.network('metro_south_cross_road_zero',{prefab:'Power Line',start_x:2460,start_z:-40,end_x:2460,end_z:40},{live:true});
await f.network('metro_actual_station_terminal',{prefab:'Power Line',start_x:2460,start_z:40,end_x:2460,end_z:104},{live:true});
for(const x of[2330,2510,2690])for(const[start_z,end_z]of[[-384,-216],[-184,-16],[16,184],[216,384],[416,584]]){if((x===2690&&start_z>=0)||(x===2510&&start_z>=200)||(x===2330&&start_z===416))continue;await f.network('walk_'+x+'_'+start_z,{prefab:'Pedestrian Pavement',start_x:x,start_z,end_x:x,end_z},{live:true});}
const d=await f.mutate('district','create_live_district',{name:'东港智造园',min_x:2160,min_z:-480,max_x:2860,max_z:720});
for(const policy of['FreeTransport','Industry4point0'])await f.mutate('policy_'+policy,'set_live_policy',{district_id:d.district_id,policy,enabled:true});
const zoned=await f.mutate('skilled_manufacturing','paint_zones',{min_x:2248,min_z:-392,max_x:2772,max_z:592,zone:'Industrial'});f.record.scope_adjustment='Phase one uses ten blocks south and west of the original diagonal highway; no through-highway grid or demolition.';console.log(JSON.stringify({district:d,zoned_cells:zoned.changed_cells,metro:f.record.steps.metro_apply?.operation?.result?.details}));await f.finish();


