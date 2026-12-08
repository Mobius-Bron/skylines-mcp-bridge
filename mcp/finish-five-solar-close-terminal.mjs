import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';
const f=await Workflow.open('existing-solar-park-five-plant-clean-capacity');
await f.network('northwest_close_solar_terminal',{prefab:'Power Line',start_x:-2860,start_z:-1184,start_node:16422,end_x:-2820,end_z:-1184},{live:true});
const nets=(await surveyNetworks()).data.items,s=nets.find(n=>n.segment_id===32443);if(!s||s.prefab!=='Power Line'||s.flags.includes('Original'))throw new Error('Unexpected unused leaf');
const linked=nets.filter(n=>n.start_node===21368||n.end_node===21368);if(linked.length!==1)throw new Error('North leaf acquired another connection');
const quote=await f.mutate('unused_north_leaf_quote','get_live_removal_quote',{segment_id:32443});await f.mutate('remove_unused_north_leaf','remove_live_network',{quote_id:quote.quote_id,allow_highway_removal:false});
const checks=[];for(const building_id of[48691,22974]){const s=(await q('get_live_facility_status',{building_id})).data;if(!s.flags.includes('Active')||s.problems!=='None')throw new Error('Solar not active');checks.push({id:building_id,flags:s.flags,power:s.power});}
f.record.reconciliation={at:new Date().toISOString(),note:'Original north backbone preview collided with diagonal highway and was never built. Existing paired solar fields already conduct across road; close west terminal verified and unused north leaf removed without changing motorway.',checks};await f.finish();console.log(JSON.stringify(f.record.reconciliation));
