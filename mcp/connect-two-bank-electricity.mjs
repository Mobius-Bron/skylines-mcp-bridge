import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';
const flow=await Workflow.open('two-bank-power-native-preview');
const preview=await flow.mutate('preview','preview_live_network',{prefab:'Power Line',start_x:192,start_z:240,start_node:16147,end_x:-360,end_z:-220,end_node:16328});
if(preview.state==='preview_ready'&&preview.cost_raw<=300000){
 const built=await flow.mutate('apply','apply_live_construction',{preview_id:preview.preview_id,max_cost_raw:preview.cost_raw});
 const found=(await surveyNetworks()).data.items.some(s=>s.segment_id===built.details.segment&&s.prefab==='Power Line');
 if(!found)throw new Error('Power interconnection readback failed');console.log(JSON.stringify({state:'built',built}));
}else console.log(JSON.stringify({state:'not_built',preview}));
await flow.finish();
