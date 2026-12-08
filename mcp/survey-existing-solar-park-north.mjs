import{queryGame as q}from'./bridge-client.mjs';import{Workflow}from'./workflow.mjs';
const b=(await q('get_buildings',{min_x:-2880,min_z:-1235,max_x:-2380,max_z:-1040,limit:300})).data.items;console.log(JSON.stringify({buildings:b}));
const f=await Workflow.open('north-side-existing-solar-park-site-check');for(const x of[-2600,-2740])console.log(JSON.stringify({x,preview:await f.mutate('solar_'+x,'preview_live_building',{prefab:'Solar Power Plant',x,z:-1216,angle:180})}));await f.finish();
