import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('university-west-cultural-museum-library-court');
const c=(await q('get_city_summary')).data;if(c.forced_paused||(c.paused&&f.record.steps.layout_pause?.operation?.state!=='completed'))throw new Error('Preserve existing pause');
await f.mutate('layout_pause','set_simulation',{paused:true,speed:3});
await f.network('cultural_street',{prefab:'Basic Road',start_x:-2800,start_z:-840,end_x:-2800,end_z:-1000},{live:true});
await f.network('cultural_water',{prefab:'Water Pipe',start_x:-2800,start_z:-840,end_x:-2800,end_z:-1000},{live:true});
try{for(const[label,candidates]of[['museum',[{prefab:'Modern Art Museum',x:-2760,z:-960,angle:90}]]]){
 for(const[index,args]of candidates.entries()){
  let p;try{p=await f.mutate(label+'_northern_candidate_'+index,'preview_live_building',args);}catch(e){if(!/NO_VALID_ROADSIDE_ANCHOR|OUTSIDE_PURCHASED_LAND/.test(e.message))throw e;console.log(JSON.stringify({label,index,rejected:e.message}));continue;}
  console.log(JSON.stringify({label,index,preview:p}));if(p.state!=='preview_ready')continue;
  const b=await f.building(label+'_northern_chosen_'+index,args,{live:true,budget:15000000});f.record[label]=b.details;break;
 }
}}finally{await f.mutate('resume','set_simulation',{paused:false,speed:3});}
f.record.note='Native cultural street south of office court, avoids original highway; museum and public library only if normal roadside/slope/collision preview passes. Bus4 stops on adjacent street.';
f.record.library_note='West-side library failed purchased-land check; not built. Southern museum first site collided; revised site retains highway and prior poles.';await f.finish();
