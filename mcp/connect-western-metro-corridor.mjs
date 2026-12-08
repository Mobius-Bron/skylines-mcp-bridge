import{Workflow}from'./workflow.mjs';
const flow=await Workflow.open('western-metro-corridor-and-university-line');
await flow.network('south_to_west',{prefab:'Metro Track',start_x:-400,start_z:-528,start_node:9295,end_x:-1248,end_z:-428,end_node:11957},{live:true,budget:6000000});
await flow.network('west_to_university',{prefab:'Metro Track',start_x:-1392,start_z:-428,start_node:413,end_x:-2288,end_z:-92,end_node:5799},{live:true,budget:6000000});
const line=await flow.mutate('create_line','create_live_metro_line',{name:'M2 西城大学线',station_id:32380});
await flow.mutate('west_stop','add_live_metro_stop',{line_id:line.line_id,station_id:18465});
await flow.mutate('university_stop','add_live_metro_stop',{line_id:line.line_id,station_id:9015});
console.log(JSON.stringify(await flow.mutate('close','finish_live_metro_line',{line_id:line.line_id})));
await flow.finish();
