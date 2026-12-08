import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
console.log(JSON.stringify({capabilities:await q('get_live_capabilities')}));
const flow=await Workflow.open('cross-river-metro-native-platform-resnap');
for(const[index,station_id]of[[0,46946],[1,32380]])console.log(JSON.stringify(await flow.mutate('platform_'+index,'move_live_metro_stop',{line_id:62,index,station_id})));
await flow.finish();
const status=[];for(const building_id of[30652,19100,24209,13365,48235])status.push((await q('get_live_facility_status',{building_id})).data);
await writeFile('artifacts/verification/waste-recovery-facilities.json',JSON.stringify(status,null,2));console.log(JSON.stringify({facilities:status}));
