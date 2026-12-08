import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';
const f=await Workflow.open('east-cultural-garden-bus-six-access');
const before=(await q('get_live_transport')).data.items.find(x=>x.line_id===247);if(!before||before.stop_count!==7)throw new Error('Unexpected line layout');
const n=(await surveyNetworks({min_x:1420,min_z:-750,max_x:1460,max_z:-410})).data.items.filter(x=>/Road/.test(x.prefab));const s=n.sort((a,b)=>Math.abs((a.start.z+a.end.z)/2+600)-Math.abs((b.start.z+b.end.z)/2+600))[0];if(!s)throw new Error('Culture avenue missing');
console.log(JSON.stringify({before,move:await f.mutate('science_and_garden_stop','move_live_bus_stop',{line_id:247,index:3,segment_id:s.segment_id,x:1434,z:-600})}));await f.finish();
