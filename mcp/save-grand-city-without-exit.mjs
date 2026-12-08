import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{stat,readFile,writeFile}from'node:fs/promises';import path from'node:path';import{createHash}from'node:crypto';
const name='澄湾_006_东站北湾与清洁能源',f=await Workflow.open('grand-city-single-progress-save-without-exit'),city=(await q('get_city_summary')).data;
if(city.city_name!=='澄湾')throw new Error('Unexpected city');
const result=await f.mutate('one_native_save','save_city',{name});
const file=path.join(process.env.LOCALAPPDATA,'Colossal Order','Cities_Skylines','Saves',name+'.crp');let previous=-1,stable=0,entry;
const until=Date.now()+90000;while(Date.now()<until){try{const s=await stat(file);if(s.size>1024&&s.size===previous)stable++;else stable=0;previous=s.size;if(stable>=2){const saves=(await q('list_saves')).data;entry=saves.items?.find(x=>JSON.stringify(x).includes(name));if(entry)break;}}catch(e){if(e.code!=='ENOENT')throw e;}await new Promise(r=>setTimeout(r,1000));}
if(stable<2||!entry)throw new Error('Native save not fully verified; inspect original request and file without submitting another');
const status=await q('get_game_status');if(status.meta.session_id!==f.record.session_id||!status.data.city_loaded)throw new Error('City session changed during save');
const bytes=await readFile(file),report={at:new Date().toISOString(),name,file,size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),native_metadata:entry,city_before:city,city_after:(await q('get_city_summary')).data,same_session:true,no_exit_or_reload:true,save_result:result};
await writeFile('artifacts/verification/grand-city-native-save.json',JSON.stringify(report,null,2));await f.finish();console.log(JSON.stringify({name,size:report.size,sha256:report.sha256,native_metadata:entry,same_session:true,no_exit_or_reload:true}));
