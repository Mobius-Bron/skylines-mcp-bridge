import{Workflow}from'./workflow.mjs';
const flow=await Workflow.open('metro-line-one-oldtown-south-campus');
const first=await flow.mutate('oldtown','create_live_metro_line',{name:'M1 双岸学园线',station_id:46946});
console.log(JSON.stringify(first));console.log(JSON.stringify(await flow.mutate('south_campus','add_live_metro_stop',{line_id:first.line_id,station_id:32380})));
console.log(JSON.stringify(await flow.mutate('close','finish_live_metro_line',{line_id:first.line_id})));await flow.finish();
