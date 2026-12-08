import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';
const f=await Workflow.open('round-two-cross-river-metro-junctions');
const old=[1751,26085,22946,33292,31436,31130];
const s=(await surveyNetworks()).data.items;
for(const id of old){const v=s.find(x=>x.segment_id===id);if(!v||v.prefab!=='Metro Track')throw new Error('Original tunnel segment changed: '+id);}
for(const id of old){const quote=await f.mutate('quote_'+id,'get_live_removal_quote',{segment_id:id});console.log(JSON.stringify(await f.mutate('remove_'+id,'remove_live_network',{quote_id:quote.quote_id,allow_highway_removal:false})));}
await f.network('river_sweeping_curve',{prefab:'Metro Track',start_x:45.83154,start_z:-47.72007,start_node:29483,end_x:-152.136,end_z:-176.459,end_node:3308,control_x:-130,control_z:-50},{live:true,budget:5000000});
await f.network('station_horizontal_approach',{prefab:'Metro Track',start_x:-204.2713,start_z:-352.9188,start_node:26902,end_x:-256,end_z:-528,end_node:24853,control_x:-100,control_z:-528},{live:true,budget:5000000});
await f.finish();
