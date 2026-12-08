import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('south-ridge-garden-six-block-transit-infrastructure');
const tiles=(await q('get_live_tiles')).data.items,tile=tiles.find(t=>t.x===2&&t.z===1);if(!tile?.owned)await f.mutate('southern_land','purchase_live_tile',{x:2,z:1,max_cost_raw:1060000});
for(const night of[false,true])await f.mutate('water_reserve_'+night,'set_service_budget',{service:'Water',budget:125,night});
const original=(await surveyNetworks()).data.items.filter(s=>s.flags.includes('Original')&&/Highway/.test(s.prefab)).map(s=>s.segment_id);
await f.network('western_city_access',{prefab:'Small 4 Lane Road',start_x:-1760,start_z:-1800,end_x:-800,end_z:-1800},{live:true,budget:1000000});
const xs=[-800,-600,-400,-200],zs=[-1800,-2000,-2200];
for(const z of zs)for(let i=0;i<3;i++)await f.network('road_h_'+z+'_'+i,{prefab:z===-1800?'Small 4 Lane Road':'Basic Road',start_x:xs[i],start_z:z,end_x:xs[i+1],end_z:z},{live:true});
for(const x of xs)for(let i=0;i<2;i++)await f.network('road_v_'+x+'_'+i,{prefab:x===-800||x===-200?'Small 4 Lane Road':'Basic Road',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});
await f.network('water_western_supply',{prefab:'Water Pipe',start_x:-1760,start_z:-1800,end_x:-800,end_z:-1800},{live:true});
for(const z of zs)for(let i=0;i<3;i++)await f.network('water_h_'+z+'_'+i,{prefab:'Water Pipe',start_x:xs[i],start_z:z,end_x:xs[i+1],end_z:z},{live:true});
for(const x of xs)for(let i=0;i<2;i++)await f.network('water_v_'+x+'_'+i,{prefab:'Water Pipe',start_x:x,start_z:zs[i],end_x:x,end_z:zs[i+1]},{live:true});
for(const[label,a,b]of[
['power_supply_west',[-2080,-2460],[-1160,-2460]],['power_supply_east',[-1160,-2460],[-840,-2460]],['power_southwest',[-840,-2460],[-840,-2340]],['power_west_south',[-840,-2340],[-840,-2240]],['clear_south_row',[-840,-2240],[-840,-2160]],['west_lower',[-840,-2160],[-840,-2040]],['clear_middle_row',[-840,-2040],[-840,-1960]],['west_upper',[-840,-1960],[-840,-1840]],['clear_north_row',[-840,-1840],[-840,-1760]],['northwest_pole',[-840,-1760],[-840,-1700]],['north_power',[-840,-1700],[-120,-1700]],['east_power',[-120,-1700],[-120,-2340]],['south_power',[-840,-2340],[-120,-2340]]])await f.network(label,{prefab:'Power Line',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});
const after=(await surveyNetworks()).data.items;if(original.some(id=>!after.some(s=>s.segment_id===id)))throw new Error('Original motorway changed');
await writeFile('artifacts/verification/south-ridge-original-highway-preserved.json',JSON.stringify({at:new Date().toISOString(),original_ids:original,all_preserved:true},null,2));await f.finish();
