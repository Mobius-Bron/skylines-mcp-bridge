import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('university-west-north-library-garden');
const c=(await q('get_city_summary')).data;if(c.paused||c.forced_paused)throw new Error('Preserve existing pause');
await f.mutate('layout_pause','set_simulation',{paused:true,speed:3});
try{
 await f.network('library_street',{prefab:'Basic Road',start_x:-2800,start_z:-520,end_x:-2800,end_z:-360},{live:true});
 await f.network('library_water',{prefab:'Water Pipe',start_x:-2800,start_z:-520,end_x:-2800,end_z:-360},{live:true});
 const args={prefab:'Library 01',x:-2760,z:-416,angle:90};const p=await f.mutate('library_check','preview_live_building',args);console.log(JSON.stringify(p));
 if(p.state==='preview_ready'){const b=await f.building('library',args,{live:true,budget:3000000});f.record.library=b.details;}
}finally{await f.mutate('resume','set_simulation',{paused:false,speed:3});}
await f.finish();
