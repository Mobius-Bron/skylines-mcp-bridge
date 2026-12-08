import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyBuildings,surveyNetworks}from'./city-survey.mjs';
const f=await Workflow.open('northbank-academic-four-block-infrastructure');const c=(await q('get_city_summary')).data;if(c.paused||c.forced_paused)throw new Error('Preserve existing pause');
const beforeBuildings=(await surveyBuildings()).data.items,protectedNetwork=(await surveyNetworks()).data.items.filter(s=>/Highway|Train.*Track|Metro.*Track/.test(s.prefab));
await f.mutate('layout_pause_v4','set_simulation',{paused:true,speed:3});
try{
 for(const[a,b]of[[[-1600,320],[-1400,320]],[[-1400,320],[-1200,320]],[[-1200,320],[-1000,320]]]){
  const label='north_'+a[0];await f.network(label,{prefab:'Small 4 Lane Road',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});await f.network(label+'_water',{prefab:'Water Pipe',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});
 }
 const xs=[-1720,-1600,-1400,-1200,-1000],northXs=[-1696,-1600,-1400,-1200,-1000];for(let i=0;i<xs.length;i++){
  const x=xs[i];await f.network('node_column_'+i,{prefab:i===4?'Small 4 Lane Road':'Basic Road',start_x:x,start_z:144,end_x:northXs[i],end_z:320},{live:true});await f.network('node_column_water_'+i,{prefab:'Water Pipe',start_x:x,start_z:144,end_x:northXs[i],end_z:320},{live:true});
 }
 for(let i=0;i<xs.length-1;i++){
  await f.network('south_nodes_'+i,{prefab:'Basic Road',start_x:xs[i],start_z:144,end_x:xs[i+1],end_z:144},{live:true});await f.network('south_nodes_water_'+i,{prefab:'Water Pipe',start_x:xs[i],start_z:144,end_x:xs[i+1],end_z:144},{live:true});
 }
 for(const[label,a,b]of[['east_old_grid',[-1120,-160],[-1000,-160]],['east_connector',[-1000,-160],[-1000,144]]]){
  await f.network(label,{prefab:'Small 4 Lane Road',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});await f.network(label+'_water',{prefab:'Water Pipe',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});
 }
 const after=(await surveyBuildings()).data.items,byId=new Map(after.map(b=>[b.building_id,b]));f.record.preexisting_building_losses=beforeBuildings.filter(b=>!byId.has(b.building_id)||byId.get(b.building_id).prefab!==b.prefab).map(b=>({id:b.building_id,prefab:b.prefab}));
 const ids=new Set((await surveyNetworks()).data.items.map(s=>s.segment_id));if(protectedNetwork.some(s=>!ids.has(s.segment_id)))throw new Error('Original transport changed');
 if([31809,40565,4206,12906,21835].some(id=>!byId.has(id)))throw new Error('Hospital, water, emergency services or original boulder changed');
 f.record.note='Four dry northbank blocks join actual road nodes1696/1600/1400/1200/1000 after rejected mid-segment joins; east920 cliff rejected. Existing north emergency/hospital access reused. Boulder21835 retained; housing after services/transit.';
}finally{await f.mutate('resume_v4','set_simulation',{paused:false,speed:3});}
await f.finish();console.log(JSON.stringify({preexisting_building_losses:f.record.preexisting_building_losses}));
