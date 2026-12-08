import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyBuildings,surveyNetworks}from'./city-survey.mjs';
const f=await Workflow.open('south-rd-vacant-industrial-land-to-clean-office');const cap=await q('get_live_capabilities');if(cap.meta.bridge_version!=='0.12.0-live')throw new Error('Corrected native footprint guard required');
const before=(await q('get_city_summary')).data;if(!before.paused)throw new Error('Use existing controlled maintenance pause');
const buildings=(await surveyBuildings()).data.items,networks=(await surveyNetworks()).data.items;const changes=[];
for(let row=0;row<6;row++)for(let col=0;col<2;col++){
 const x=2360+col*200,z=-540-row*200;
 const r=await f.mutate('vacant_'+row+'_'+col,'rezone_live_vacant_cells',{min_x:x,min_z:z-160,max_x:x+200,max_z:z,source_zone:'Industrial',target_zone:'Office'});changes.push(r);
}
const afterBuildings=(await surveyBuildings()).data.items,afterNetworks=(await surveyNetworks()).data.items,after=(await q('get_city_summary')).data;
const byId=new Map(afterBuildings.map(b=>[b.building_id,b]));const lost=buildings.filter(b=>{const n=byId.get(b.building_id);return!n||n.prefab!==b.prefab||Math.hypot(n.position.x-b.position.x,n.position.z-b.position.z)>.1;});
const remaining=new Set(afterNetworks.map(n=>n.segment_id));const missing=networks.filter(n=>!remaining.has(n.segment_id));
if(lost.length||missing.length||before.population!==after.population||before.money_raw!==after.money_raw)throw new Error('Paused preservation check failed; inspect without further action');
f.record.changed_cells=changes.reduce((s,r)=>s+r.changed_vacant_cells,0);f.record.preserved_buildings=buildings.length;f.record.preserved_network_segments=networks.length;f.record.before=before;f.record.after=after;f.record.changes=changes;
await f.finish();console.log(JSON.stringify({changed_vacant_cells:f.record.changed_cells,preserved_buildings:buildings.length,preserved_network_segments:networks.length,population_unchanged:true,money_unchanged:true,changes}));
