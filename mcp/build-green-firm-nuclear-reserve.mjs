import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyBuildings,surveyNetworks}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('green-firm-nuclear-utility-reserve');
const before=(await surveyBuildings()).data.items,site={x:-2748,z:-1480};
if(before.some(b=>!['Electricity Pole','Water Pipe Junction'].includes(b.prefab)&&Math.hypot(b.position.x-site.x,b.position.z-site.z)<100))throw new Error('Vacant nuclear reserve requires 100m building clearance');
const root=(await surveyNetworks()).data.items.filter(n=>n.prefab==='Water Pipe').flatMap(n=>[['start',n.start_node],['end',n.end_node]].map(([end,id])=>({id,p:n[end]}))).find(n=>Math.hypot(n.p.x+2760,n.p.z+1600)<.5);if(!root||root.id!==7989)throw new Error('Existing connected water junction missing');
await f.network('vacant_utility_access_west_turn',{prefab:'Basic Road',start_x:-2760,start_z:-1600,start_node:27230,end_x:-2792,end_z:-1568});
await f.network('vacant_utility_access_north',{prefab:'Basic Road',start_x:-2792,start_z:-1568,end_x:-2792,end_z:-1424});
// Existing 16658 + 34072 already join the east main to7989. Reuse them; the
// redundant overlapping first proposal was rejected and was never built.
await f.network('utility_water_west_turn',{prefab:'Water Pipe',start_x:-2760,start_z:-1600,start_node:root.id,end_x:-2792,end_z:-1568});
await f.network('utility_water_north',{prefab:'Water Pipe',start_x:-2792,start_z:-1568,end_x:-2792,end_z:-1424});
// Native FindClosestZone uses the clicked growable cell (four cells deep),
// then offsets the actual large public footprint. Click36m from the road.
const built=await f.building('nuclear_native_four_cell_anchor',{prefab:'Nuclear Power Plant',x:site.x-8,z:site.z,angle:90},{budget:20000000,live:true});
await writeFile('artifacts/verification/green-nuclear-reserve-built.json',JSON.stringify({at:new Date().toISOString(),built,before_buildings:before,facility:(await q('get_live_facility_status',{building_id:built.details.building_id})).data,note:'Vacant utility reserve; native cost and placement. Zero native ground pollution and no fuel resource. Actual water, output and electricity distribution need commissioning readback.'},null,2));await f.finish();
