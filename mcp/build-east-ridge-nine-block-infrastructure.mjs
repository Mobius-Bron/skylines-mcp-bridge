import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks,surveyBuildings}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('east-ridge-walkable-nine-block-infrastructure');
const network=f.network.bind(f);f.network=(label,args,options)=>f.record.steps[label+'_apply']?.operation?.state==='completed'?Promise.resolve(f.record.steps[label+'_apply'].operation.result):network(label,args,options);
const original=(await surveyNetworks()).data.items.filter(s=>s.flags.includes('Original')&&/Highway|Train.*Track/.test(s.prefab)).map(s=>s.segment_id);
for(const z of[-2000,-2240]){if(z===-2240)continue;await f.network('west_city_access_'+z,{prefab:'Small 4 Lane Road',start_x:-200,start_z:z,end_x:200,end_z:z},{live:true});}
const xs=[200,400,560,840],zs=[-2000,-2240,-2440,-2640];
for(const z of zs)for(let i=0;i<3;i++)await f.network('road_h_'+z+'_'+i,{prefab:z===-2000?'Small 4 Lane Road':'Basic Road',start_x:xs[i],start_z:z,end_x:xs[i+1],end_z:z},{live:true});
for(const x of xs)for(let i=0;i<3;i++)await f.network('road_v_'+x+'_'+i,{prefab:x===200||x===840?'Small 4 Lane Road':'Basic Road',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});
await f.network('second_city_access',{prefab:'Basic Road',start_x:-200,start_z:-2200,end_x:200,end_z:-2240},{live:true});
await f.network('water_from_west_town',{prefab:'Water Pipe',start_x:-200,start_z:-2000,end_x:200,end_z:-2000},{live:true});
for(const z of zs)for(let i=0;i<3;i++)await f.network('water_h_'+z+'_'+i,{prefab:'Water Pipe',start_x:xs[i],start_z:z,end_x:xs[i+1],end_z:z},{live:true});
for(const x of xs)for(let i=0;i<3;i++)await f.network('water_v_'+x+'_'+i,{prefab:'Water Pipe',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});
const beforePower=(await q('get_network_nodes',{min_x:-122,min_z:-1950,max_x:-118,max_z:-1810,filter:'Power Line',limit:100})).data.items.filter(n=>n.segments.length);const n=beforePower.sort((a,b)=>Math.abs(a.position.z+1880)-Math.abs(b.position.z+1880))[0];if(!n)throw new Error('West town real grid node absent');
await f.network('external_feed',{prefab:'Power Line',start_x:n.position.x,start_z:n.position.z,start_node:n.node_id,end_x:120,end_z:-1880},{live:true});
for(const[label,start_z,end_z]of[['west_north',-1880,-1960],['clear_first_access',-1960,-2040],['west_middle',-2040,-2192],['clear_second_access',-2192,-2272],['west_south',-2272,-2840]])await f.network(label,{prefab:'Power Line',start_x:120,start_z,end_x:120,end_z},{live:true});
for(const[label,start_x,end_x]of[['south_west',120,460],['south_boulder_clearance',460,560],['south_east',560,880]])await f.network(label,{prefab:'Power Line',start_x,start_z:-2840,end_x,end_z:-2840},{live:true});
await f.network('east_south_perimeter',{prefab:'Power Line',start_x:880,start_z:-2840,end_x:880,end_z:-1980},{live:true});
const after=(await surveyNetworks()).data.items;if(original.some(id=>!after.some(s=>s.segment_id===id)))throw new Error('Original motorway or railway changed');
const boulders=[426,1908,8083,17111,18759,23716,37159],built=(await surveyBuildings()).data.items;if(boulders.some(id=>!built.some(b=>b.building_id===id&&b.prefab.startsWith('Boulder'))))throw new Error('Original natural boulder changed');await writeFile('artifacts/verification/east-ridge-original-corridors-preserved.json',JSON.stringify({at:new Date().toISOString(),original_ids:original,all_preserved:true,preserved_boulders:boulders,boulders_verified:true},null,2));await f.finish();
