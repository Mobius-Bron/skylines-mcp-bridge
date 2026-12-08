import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const f=await Workflow.open('south-bay-civic-real-water-power-commissioning'),built=JSON.parse(await readFile('artifacts/workflows/south-bay-civic-exhibition-metro-and-water-reserve.json','utf8')).facilities,info={};
for(const[role,b]of Object.entries(built))info[role]=(await q('get_live_prefab',{name:b.prefab})).data;
const edge=async(label,a,b,extra={})=>f.network(label,{prefab:'Power Line',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1],...extra},{live:true});
const roots=(await q('get_network_nodes',{min_x:-1500,min_z:-2480,max_x:-960,max_z:-2320,filter:'Power Line',limit:150})).data.items;for(const id of[329,13208,14279,25437])if(!roots.some(n=>n.node_id===id&&n.flags.includes('Electricity')))throw new Error('Fresh energized source required '+id);
const arc=roots.find(n=>n.node_id===13208);
await edge('north_live_arc_source',[arc.position.x,arc.position.z],[-1000,-2080],{start_node:arc.node_id});
const northRoles=['clinic','primary','police','fire'],northXs=[-1000,...northRoles.map(r=>built[r].position.x)].sort((a,b)=>b-a);for(let i=0;i<northXs.length-1;i++)await edge('north_trunk_'+i,[northXs[i],-2080],[northXs[i+1],-2080]);
const feeds=[];
for(const role of northRoles){const b=built[role],p=info[role],rad=b.angle*Math.PI/180,end={x:b.position.x+Math.sin(rad)*(p.length*4+12),z:b.position.z-Math.cos(rad)*(p.length*4+12)};await edge(role+'_rear',[b.position.x,-2080],[end.x,end.z]);feeds.push({role,end});}
for(const[label,a,b,extra]of[
 ['south_live_root',[-1000,-2460],[-1000,-2560],{start_node:329}],['south_access_clear_span',[-1000,-2560],[-1000,-2640],{}],['school_branch_point',[-1000,-2640],[-1000,-2680],{}],['east_ring_south',[-1000,-2680],[-1000,-2868],{}],
 ['metro_perpendicular_root',[-1432,-2460],[-1432,-2440],{start_node:14279}],['metro_west_approach',[-1432,-2440],[-1472,-2440],{}],['metro_clear_midroad_span',[-1472,-2440],[-1472,-2360],{}],['metro_west_side',[-1472,-2360],[-1472,built.metro.position.z-20],{}],['metro_rear_leaf',[-1472,built.metro.position.z-20],[built.metro.position.x,built.metro.position.z-20],{}],
 ['expo_perpendicular_root',[-1248,-2460],[-1248,-2500],{start_node:25437}],['expo_rear_leaf',[-1248,-2500],[built.expo.position.x,built.expo.position.z+info.expo.length*4+12],{}]
])await edge(label,a,b,extra);
feeds.push({role:'metro',end:{x:built.metro.position.x,z:built.metro.position.z-20}},{role:'expo',end:{x:built.expo.position.x,z:built.expo.position.z+info.expo.length*4+12}});
const westRoot=(await q('get_network_nodes',{min_x:-1714,min_z:-2462,max_x:-1710,max_z:-2458,filter:'Power Line',limit:20})).data.items.find(n=>n.node_id===16368&&n.flags.includes('Electricity'));if(!westRoot)throw new Error('Actual energized west source required');
await edge('west_live_perimeter_source',[-1712,-2460],[-1712,-2600],{start_node:westRoot.node_id});await edge('west_perimeter_south',[-1712,-2600],[-1712,-2816]);await edge('south_tower_front_west',[-1712,-2816],[-1640,-2816]);await edge('south_tower_front_east',[-1640,-2816],[-1544,-2816]);
const westTowerEnd={x:built.water_west.position.x-info.water_west.width*4-12,z:built.water_west.position.z},eastTowerEnd={x:built.water_east.position.x-info.water_east.width*4-12,z:built.water_east.position.z};await edge('west_tower_side_leaf',[-1712,-2816],[westTowerEnd.x,westTowerEnd.z]);await edge('east_tower_side_leaf',[-1640,-2816],[eastTowerEnd.x,eastTowerEnd.z]);
const garden=built.garden,gardenEnd={x:garden.position.x,z:garden.position.z-(info.garden.length*4+12)},library=built.library,libEnd={x:library.position.x,z:library.position.z+info.library.length*4+12},hs=built.highschool,hsEnd={x:hs.position.x,z:hs.position.z+info.highschool.length*4+12};
for(const[label,a,b]of[
 ['garden_clear_bottom_road',[-1640,-2816],[-1640,-2760]],['garden_rear_approach',[-1640,-2760],[-1640,gardenEnd.z]],['garden_rear_leaf',[-1640,gardenEnd.z],[gardenEnd.x,gardenEnd.z]],
 ['library_west_approach',[gardenEnd.x,gardenEnd.z],[-1600,gardenEnd.z]],['library_clear_column_span',[-1600,gardenEnd.z],[-1520,libEnd.z+8]],['library_rear_leaf',[-1520,libEnd.z+8],[libEnd.x,libEnd.z]],
 ['highschool_clear_east_column',[-1000,-2680],[-1080,-2660]],['highschool_rear_leaf',[-1080,-2660],[hsEnd.x,hsEnd.z]]
])await edge(label,a,b);
feeds.push({role:'garden',end:gardenEnd},{role:'library',end:libEnd},{role:'highschool',end:hsEnd});
for(const[role,source,waypoint]of[['water_west',[-1680,-2800],null],['water_east',[-1560,-2800],[-1560,-2840]]]){
 const b=built[role],items=(await q('get_buildings',{min_x:b.position.x-25,min_z:b.position.z-25,max_x:b.position.x+25,max_z:b.position.z+25,limit:50})).data.items,node=items.find(x=>x.building_id===b.building_id)?.network_nodes.find(n=>n.prefab==='Water Pipe');if(!node)throw new Error('Actual tower water node required');let start=source;
 if(waypoint){await f.network(role+'_water_spur',{prefab:'Water Pipe',start_x:source[0],start_z:source[1],end_x:waypoint[0],end_z:waypoint[1]},{live:true});start=waypoint;}
 await f.network(role+'_actual_water_connection',{prefab:'Water Pipe',start_x:start[0],start_z:start[1],end_x:node.position.x,end_z:node.position.z,end_node:node.node_id},{live:true});feeds.push({role,end:role==='water_west'?westTowerEnd:eastTowerEnd});
}
const registry=JSON.parse(await readFile('artifacts/critical-power-feeds.json','utf8'));if(registry.session_id!==f.record.session_id)throw new Error('Foreign registry');for(const{role,end}of feeds){const b=built[role];registry.feeds=registry.feeds.filter(x=>x.id!==b.building_id);registry.feeds.push({id:b.building_id,prefab:b.prefab,x:b.position.x,z:b.position.z,end_x:end.x,end_z:end.z});}registry.updated_at=new Date().toISOString();await writeFile('artifacts/critical-power-feeds.json',JSON.stringify(registry,null,2));
for(const[role,b]of Object.entries(built))await f.mutate(role+'_normal_commissioning_on','set_live_facility_enabled',{building_id:b.building_id,enabled:true});f.record.feeds=feeds;f.record.facilities=built;await f.finish();console.log(JSON.stringify({commissioned:Object.entries(built).map(([role,b])=>({role,id:b.building_id})),registered_feeds:feeds.length,services:(await q('get_city_services')).data}));
