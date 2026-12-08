import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const city=(await queryGame('get_city_summary')).data;if(city.money_display<36000)throw new Error('Retain operating funds');
if((await queryGame('get_ui_state')).data.modal_input)throw new Error('Modal UI active');
const flow=await Workflow.open('first-bus-depot');
await flow.building('depot',{prefab:'Bus Depot',x:-300,z:-236,angle:180},{live:true,budget:3000000});
await flow.finish();
