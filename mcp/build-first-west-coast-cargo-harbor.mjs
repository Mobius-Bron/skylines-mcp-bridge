import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('first-west-coast-cargo-harbor-native-shore');
const tile=(await q('get_live_tiles')).data.items.find(t=>t.x===0&&t.z===2);if(!tile.owned)throw new Error('Normal coastal land ownership required');
const built=await f.building('cargo_harbor',{prefab:'Cargo Harbor',x:-3040,z:40,angle:270},{live:true,budget:6000000});f.record.harbor=built.details;f.record.note='Normally unlocked owned base harbor, native shoreline placement. Road, water, electricity and actual ships/trucks are separate verification, not yet claimed.';await f.finish();console.log(JSON.stringify(built.details));
