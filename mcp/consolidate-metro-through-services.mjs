import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('metro-two-through-lines-and-fewer-transfers');
const physical=(await surveyNetworks()).data.items.filter(s=>/Metro.*Track/.test(s.prefab)).map(s=>s.segment_id);f.record.physical_track_ids_before=physical;f.record.original_lines=(await q('get_live_transport')).data.items.filter(l=>l.transport_info==='Metro');await f.persist();
for(const[label,line_id,index,station_id]of[
['m2_out_southgate',48,3,30675],['m2_out_garden',48,4,26532],['m2_return_southgate',48,5,30675],['m2_return_university',48,6,9015],['m2_return_west_hub',48,7,18465],
['m1_out_east_station',62,1,8476],['m1_out_research',62,2,27747],['m1_return_east_station',62,3,8476],['m1_return_old_town',62,4,46946]]){
console.log(JSON.stringify({label,result:await f.mutate(label,'insert_live_metro_stop',{line_id,index,station_id})}));}
await f.mutate('m1_name','rename_live_line',{line_id:62,name:'M1 双岸东港贯通线'});await f.mutate('m2_name','rename_live_line',{line_id:48,name:'M2 大学南岭贯通线'});
await f.mutate('resume_after_live_editing','set_simulation',{paused:false,speed:3});
const deadline=Date.now()+90000;let results;
while(Date.now()<deadline){results=await Promise.all([48,62].map(async line_id=>(await q('get_live_line_paths',{line_id})).data));if(results.every(r=>r.all_paths_ready&&r.line.vehicles>0))break;await new Promise(r=>setTimeout(r,1000));}
if(!results.every(r=>r.all_paths_ready&&r.line.vehicles>0))throw new Error('New through routes are not ready; keep all former services and inspect');
const after=(await surveyNetworks()).data.items;if(physical.some(id=>!after.some(s=>s.segment_id===id)))throw new Error('Physical subway track changed');
f.record.operating_through_lines=results;f.record.physical_tracks_preserved=true;await f.persist();await writeFile('artifacts/verification/metro-through-lines-before-short-line-retirement.json',JSON.stringify({at:new Date().toISOString(),results,physical_tracks_preserved:true},null,2));console.log(JSON.stringify({through_lines:results.map(r=>({name:r.line.name,stops:r.line.stop_count,vehicles:r.line.vehicles,length:r.line.length,ready:r.all_paths_ready})),next:'Retire old lines only after rechecking coverage and native dispatch'}));
