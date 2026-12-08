import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const flow=await Workflow.open('south-campus-metro-station');
const built=await flow.building('station',{prefab:'Metro Entrance',x:-328,z:-524,angle:0},{live:true,budget:1500000});
const b=(await queryGame('get_buildings',{min_x:-380,min_z:-560,max_x:-280,max_z:-480,limit:100})).data.items.find(x=>x.building_id===built.details.building_id);console.log(JSON.stringify({station:b}));await flow.finish();
