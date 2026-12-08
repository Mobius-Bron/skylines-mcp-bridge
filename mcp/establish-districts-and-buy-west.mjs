import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const flow=await Workflow.open('real-districts-and-western-land');
for(const[label,name,bounds]of[
 ['old_town','澄湾老城',{min_x:-300,min_z:450,max_x:540,max_z:940}],
 ['south_campus','南岸学园',{min_x:-560,min_z:-810,max_x:-180,max_z:-230}],
 ['southwest_garden','西南林岸',{min_x:-940,min_z:-940,max_x:-620,max_z:-630}],
]){
 const result=await flow.mutate(label,'create_live_district',{name,...bounds});console.log(JSON.stringify(result));
 if(label==='southwest_garden')console.log(JSON.stringify(await flow.mutate('smoke_detectors','set_live_policy',{district_id:result.district_id,policy:'SmokeDetectors',enabled:true})));
}
const tile=(await queryGame('get_live_tiles')).data.items.find(t=>t.x===1&&t.z===2);
if(!tile.can_purchase||tile.price_raw>500000)throw new Error('Western tile not normally purchasable within budget');
console.log(JSON.stringify(await flow.mutate('west_land','purchase_live_tile',{x:1,z:2,max_cost_raw:tile.price_raw})));
await flow.finish();
