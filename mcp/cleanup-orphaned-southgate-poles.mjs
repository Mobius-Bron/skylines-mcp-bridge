import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('southgate-burned-orphan-pole-cleanup');
const nodes=(await q('get_network_nodes',{min_x:-2640,min_z:-2000,max_x:-2600,max_z:-1800,limit:100})).data.items;
const buildings=(await q('get_buildings',{min_x:-2640,min_z:-2000,max_x:-2600,max_z:-1800,limit:100})).data.items;
for(const building_id of[31942,32404]){
 const b=buildings.find(x=>x.building_id===building_id);if(!b||b.prefab!=='Electricity Pole'||!b.flags.includes('BurnedDown')||nodes.some(x=>x.building_id===building_id))throw new Error('Burned orphan pole changed; inspect');
 const p=await f.mutate('quote_'+building_id,'preview_live_building_removal',{building_id});
 console.log(JSON.stringify(await f.mutate('clear_'+building_id,'remove_live_building',{quote_id:p.quote_id,allow_occupied:false,allow_service_or_original:true})));
}
const samples=[];for(const[x,z]of[[-2516,-2224],[-2216,-2228],[-2788,-2080],[-2516,-744]])samples.push({x,z,...(await q('sample_utilities',{x,z})).data});
if(samples.some(x=>!x.electricity))throw new Error('Inspect surviving supply; local electricity missing');
await writeFile('artifacts/verification/southgate-orphan-pole-cleanup.json',JSON.stringify({at:new Date().toISOString(),removed_orphan_models:[31942,32404],live_power_nodes_at_damaged_locations:nodes.length,service_samples:samples},null,2));await f.finish();
