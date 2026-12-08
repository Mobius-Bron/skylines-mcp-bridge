import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
if((await q('get_city_summary')).data.money_display<220000)throw new Error('Southgate requires capital reserve');
const f=await Workflow.open('southgate-transit-neighborhood-phase-one');
await f.network('access_south',{prefab:'Small 4 Lane Road',start_x:-1660,start_z:-1240,end_x:-1660,end_z:-1600},{live:true});
await f.network('access_west',{prefab:'Small 4 Lane Road',start_x:-1660,start_z:-1600,end_x:-2160,end_z:-1600},{live:true});
const xs=[-2160,-2360,-2560],zs=[-1600,-1800,-2000,-2200];
for(let i=0;i<zs.length;i++)for(let j=0;j<xs.length-1;j++)await f.network('grid_h_'+i+'_'+j,{prefab:'Basic Road',start_x:xs[j],start_z:zs[i],end_x:xs[j+1],end_z:zs[i]},{live:true});
for(let i=0;i<xs.length;i++)for(let j=0;j<zs.length-1;j++){
 const args={prefab:'Basic Road',start_x:xs[i],start_z:zs[j],end_x:xs[i],end_z:zs[j+1]};
 if(i===0&&j===0){const a=(await q('get_network_nodes',{min_x:-2161,min_z:-1601,max_x:-2159,max_z:-1599,filter:'Road',limit:10})).data.items;if(a.length!==1)throw new Error('Southgate road anchor ambiguous');args.start_node=a[0].node_id;}
 await f.network('v_'+i+'_'+j,args,{live:true});
}
await f.network('water_source',{prefab:'Water Pipe',start_x:-2380,start_z:-1240,end_x:-2620,end_z:-1400},{live:true});
for(const[start_z,end_z]of[[-1400,-1600],[-1600,-1800],[-1800,-2000],[-2000,-2200]])await f.network('water_spine_'+(-end_z),{prefab:'Water Pipe',start_x:-2620,start_z,end_x:-2620,end_z},{live:true});
for(const z of zs)await f.network('water_row_'+(-z),{prefab:'Water Pipe',start_x:-2620,start_z:z,end_x:-2160,end_z:z},{live:true});
await f.network('power_source',{prefab:'Power Line',start_x:-2340,start_z:-1400,end_x:-2620,end_z:-1400},{live:true});
await f.network('power_spine',{prefab:'Power Line',start_x:-2620,start_z:-1400,end_x:-2620,end_z:-2300},{live:true});
for(const[label,prefab,x,z,angle,budget]of[
 ['metro','Metro Entrance',-2440,-1624,0,1500000],['clinic','medicalclinicEU',-2520,-2224,0,1000000],['primary','Elementary_School_EU',-2220,-2224,0,1000000],['fire','firehouse_EU',-2440,-2224,0,1200000],['police','police_station_EU',-2320,-2224,0,1200000],['park','JapaneseGarden',-2260,-1576,180,500000],
])await f.building(label,{prefab,x,z,angle},{live:true,budget});
// Public paths are reserved and built before private growth.
for(const x of[-2460,-2260])for(const[start_z,end_z]of[[-1616,-1784],[-1816,-1984],[-2016,-2184]])await f.network('walk_'+(-x)+'_'+(-start_z),{prefab:'Pedestrian Pavement',start_x:x,start_z,end_x:x,end_z},{live:true});
for(const[label,args]of[
 ['shops',{min_x:-2550,min_z:-1635,max_x:-2170,max_z:-1610,zone:'CommercialLow'}],
 ['offices',{min_x:-2596,min_z:-2170,max_x:-2572,max_z:-1640,zone:'Office'}],
 ['homes',{min_x:-2550,min_z:-2190,max_x:-2170,max_z:-1645,zone:'ResidentialHigh'}],
]){const r=await f.mutate(label,'paint_zones',args);console.log(JSON.stringify({label,changed_cells:r.changed_cells}));}
console.log(JSON.stringify({metro:f.record.steps.metro_apply.operation.result.details}));await f.finish();
