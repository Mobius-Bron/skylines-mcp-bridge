import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('north-bay-walk-to-campus-first-four-blocks');
await f.network('east_campus_link',{prefab:'Basic Road',start_x:-2080,start_z:-160,start_node:12155,end_x:-2080,end_z:0},{live:true});
await f.network('west_campus_orthogonal_link',{prefab:'Basic Road',start_x:-2400,start_z:-120,start_node:1569,end_x:-2400,end_z:0},{live:true});
await f.network('west_campus_entry',{prefab:'Basic Road',start_x:-2400,start_z:0,end_x:-2280,end_z:0},{live:true});
const xs=[-2280,-2080,-1880],zs=[0,160,320];
for(const z of zs)for(let i=0;i<2;i++)await f.network('h_'+z+'_'+i,{prefab:'Basic Road',start_x:xs[i],start_z:z,end_x:xs[i+1],end_z:z},{live:true});
for(const x of xs)for(let i=0;i<2;i++)await f.network('v_'+(-x)+'_'+i,{prefab:'Basic Road',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});
await f.network('water_in',{prefab:'Water Pipe',start_x:-2200,start_z:-80,start_node:26233,end_x:-2280,end_z:0},{live:true});
for(const z of zs)for(let i=0;i<2;i++)await f.network('water_h_'+z+'_'+i,{prefab:'Water Pipe',start_x:xs[i],start_z:z,end_x:xs[i+1],end_z:z},{live:true});
for(const x of xs)for(let i=0;i<2;i++)await f.network('water_v_'+(-x)+'_'+i,{prefab:'Water Pipe',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});
// Reuse campus connections; keep a peripheral line away from residential frontages.
// Use an existing live east-side connection. Explicit short spans keep new poles
// away from the three road axes and the two reserved pedestrian shortcuts.
const powerXs=[-1798,-1840,-1920,-1960,-2040,-2120,-2160,-2240,-2320,-2340];
for(let i=0;i<powerXs.length-1;i++){const a={prefab:'Power Line',start_x:powerXs[i],start_z:80,end_x:powerXs[i+1],end_z:80};if(i===0)a.start_node=5190;await f.network('east_grid_trunk_'+i,a,{live:true});}
await f.network('west_grid_edge',{prefab:'Power Line',start_x:-2340,start_z:80,end_x:-2340,end_z:360},{live:true});
for(const x of[-2180,-1980])for(const[start_z,end_z]of[[16,144],[176,304]])await f.network('walk_'+(-x)+'_'+start_z,{prefab:'Pedestrian Pavement',start_x:x,start_z,end_x:x,end_z},{live:true});
for(const[label,prefab,x,z,angle,budget]of[['north_park','Regular Park',-2180,344,180,100000],['local_fire','firehouse_EU',-1900,344,180,1200000]]){
 const a={prefab,x,z,angle};const p=await f.mutate(label+'_check','preview_live_building',a);console.log(JSON.stringify({label,p}));if(p.state==='preview_ready')await f.building(label,a,{live:true,budget});
}
for(const[label,a]of[['local_shops',{min_x:-2268,min_z:284,max_x:-1892,max_z:308,zone:'CommercialLow'}],['homes',{min_x:-2270,min_z:-36,max_x:-1890,max_z:276,zone:'ResidentialHigh'}]]){const r=await f.mutate(label,'paint_zones',a);console.log(JSON.stringify({label,changed_cells:r.changed_cells}));}
const d=await f.mutate('district','create_live_district',{name:'北湾学园住区',min_x:-2340,min_z:-40,max_x:-1800,max_z:420});
for(const policy of['FreeTransport','RecreationBoost'])await f.mutate('policy_'+policy,'set_live_policy',{district_id:d.district_id,policy,enabled:true});
await f.finish();console.log(JSON.stringify({district:d,city:(await q('get_city_summary')).data}));
