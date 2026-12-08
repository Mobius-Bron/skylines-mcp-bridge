import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const city=(await queryGame('get_city_summary')).data;if(city.money_display<26000)throw new Error('Require stable supply budget');
const flow=await Workflow.open('west-commercial-water-and-east-coal');
await flow.network('commercial_water',{prefab:'Water Pipe',start_x:-1120,start_z:-720,start_node:16698,end_x:-1480,end_z:-720},{live:true});
await flow.building('east_coal',{prefab:'Coal Power Plant',x:704,z:196,angle:0},{live:true,budget:1900000});
await flow.network('east_coal_water_drop',{prefab:'Water Pipe',start_x:768,start_z:300,end_x:768,end_z:180},{live:true});
await flow.network('east_coal_water_cross',{prefab:'Water Pipe',start_x:768,start_z:180,end_x:640,end_z:180},{live:true});
await flow.network('east_coal_power_terminal',{prefab:'Power Line',start_x:656,start_z:240,end_x:656,end_z:196},{live:true});
await flow.finish();
