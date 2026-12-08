import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';import{surveyNetworks}from'./city-survey.mjs';
const f=await Workflow.open('metro-two-through-lines-and-fewer-transfers');
for(const[line_id,replacement_line_id]of[[174,48],[140,48],[134,62],[74,62]]){
if(f.record.steps['retire_'+line_id]?.operation?.state==='completed')continue;
let p;for(let i=0;i<30;i++){p=(await q('get_live_line_paths',{line_id:replacement_line_id})).data;if(p.all_paths_ready&&p.line.vehicles>0)break;await new Promise(r=>setTimeout(r,1000));}if(!p.all_paths_ready||p.line.vehicles===0)throw new Error('Replacement service not ready');
const quote=await f.mutate('retire_quote_'+line_id,'preview_live_line_removal',{line_id,replacement_line_id});console.log(JSON.stringify({quote}));console.log(JSON.stringify(await f.mutate('retire_'+line_id,'remove_live_line',{quote_id:quote.quote_id})));}
const nets=(await surveyNetworks()).data.items;if(f.record.physical_track_ids_before.some(id=>!nets.some(s=>s.segment_id===id)))throw new Error('Physical track changed');
const lines=(await q('get_live_transport')).data.items.filter(l=>l.transport_info==='Metro');const paths=await Promise.all(lines.map(async l=>(await q('get_live_line_paths',{line_id:l.line_id})).data));
await writeFile('artifacts/verification/metro-two-through-lines-completed.json',JSON.stringify({at:new Date().toISOString(),lines,paths,former_services:[174,140,134,74],physical_tracks_preserved:true},null,2));f.record.final_lines=lines;await f.finish();console.log(JSON.stringify({lines:lines.map(l=>({id:l.line_id,name:l.name,stops:l.stop_count,vehicles:l.vehicles,length:l.length,riders:l.resident_passengers_native_average})),all_ready:paths.every(x=>x.all_paths_ready)}));
