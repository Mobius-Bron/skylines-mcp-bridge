import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('first-normally-unlocked-solar-power-plant');
console.log(JSON.stringify({solar:(await q('get_live_prefab',{name:'Solar Power Plant'})).data}));
await f.network('access',{prefab:'Small 4 Lane Road',start_x:-2380,start_z:-1240,end_x:-2760,end_z:-1240},{live:true});
await f.network('water_solar_branch',{prefab:'Water Pipe',start_x:-2620,start_z:-1400,start_node:8559,end_x:-2600,end_z:-1240},{live:true});
await f.building('solar',{prefab:'Solar Power Plant',x:-2600,z:-1264,angle:0},{live:true,budget:8000000});
await f.network('grid_terminal',{prefab:'Power Line',start_x:-2620,start_z:-1400,start_node:73,end_x:-2600,end_z:-1360},{live:true});await f.finish();
