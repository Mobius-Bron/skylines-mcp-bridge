import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';
const f=await Workflow.open('qingyan-clean-office-six-block-infrastructure');const c=(await q('get_city_summary')).data;if(c.paused||c.forced_paused)throw new Error('Preserve existing pause');
const before=(await surveyNetworks()).data.items.filter(s=>/Highway|Train Track/.test(s.prefab));
await f.mutate('pause_layout','set_simulation',{paused:true,speed:3});
try{
 const xs=[960,1120,1280],zs=[-2320,-2480,-2640,-2800];
 for(const[xi,x]of xs.entries())for(let row=0;row<3;row++){
  await f.network('column_'+xi+'_'+row,{prefab:xi===1?'Basic Road':'Small 4 Lane Road',start_x:x,start_z:zs[row],end_x:x,end_z:zs[row+1]},{live:true});
  await f.network('column_water_'+xi+'_'+row,{prefab:'Water Pipe',start_x:x,start_z:zs[row],end_x:x,end_z:zs[row+1]},{live:true});
 }
 for(const[row,z]of zs.entries())for(let col=0;col<2;col++){
  await f.network('row_'+row+'_'+col,{prefab:'Basic Road',start_x:xs[col],start_z:z,end_x:xs[col+1],end_z:z},{live:true});
  await f.network('row_water_'+row+'_'+col,{prefab:'Water Pipe',start_x:xs[col],start_z:z,end_x:xs[col+1],end_z:z},{live:true});
 }
 for(const[label,start,end]of[['north_access',[840,-2504],[960,-2480]],['south_access',[840,-2576],[960,-2640]]]){
  await f.network(label,{prefab:'Basic Road',start_x:start[0],start_z:start[1],end_x:end[0],end_z:end[1]},{live:true});
  await f.network(label+'_water',{prefab:'Water Pipe',start_x:start[0],start_z:start[1],end_x:end[0],end_z:end[1]},{live:true});
 }
 const after=(await surveyNetworks()).data.items,ids=new Set(after.map(s=>s.segment_id));if(before.some(s=>!ids.has(s.segment_id)))throw new Error('Protected original transport changed');
 f.record.original_rail_highway_preserved=before.length;f.record.note='Dry western band selected after lake and original rail/highway excluded broad southeast candidates. Six compact office blocks, two local accesses, utilities; zoning only after full service and transit.';
}finally{await f.mutate('resume','set_simulation',{paused:false,speed:3});}
await f.finish();
