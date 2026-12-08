import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile}from'node:fs/promises';
const f=await Workflow.open('train-station-close-terminal-and-m4-completion');
await f.network('station_close_terminal',{prefab:'Power Line',start_x:1436,start_z:500,end_x:1420,end_z:500},{live:true});
const earlier=JSON.parse(await readFile('artifacts/workflows/east-railway-real-tracks-and-metro-link.json','utf8'));
const line=earlier.steps.metro_start.operation.result.line_id;
const station=(await q('get_buildings',{min_x:1330,min_z:690,max_x:1355,max_z:710,limit:100})).data.items.find(x=>x.building_id===8476);
if(!station?.flags.includes('Active'))throw new Error('East metro is still inactive; do not duplicate line');
await f.mutate('add_real_station','add_live_metro_stop',{line_id:line,station_id:8476});
console.log(JSON.stringify(await f.mutate('finish_m4','finish_live_metro_line',{line_id:line})));await f.finish();
