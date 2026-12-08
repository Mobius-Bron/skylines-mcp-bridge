import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('west-coast-seventh-tile-for-real-harbor');const tile=(await q('get_live_tiles')).data.items.find(t=>t.x===0&&t.z===2);if(!tile.can_purchase||tile.owned||tile.price_raw>2500000)throw new Error('Inspect normal coastal purchase availability');
const result=await f.mutate('normal_coastal_purchase','purchase_live_tile',{x:0,z:2,max_cost_raw:tile.price_raw});f.record.result=result;await f.finish();console.log(JSON.stringify(result));
