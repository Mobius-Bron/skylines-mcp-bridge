import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const baseline=JSON.parse(await readFile('artifacts/verification/user-expanded-housing-industry-office-baseline.json','utf8'));
const f=await Workflow.open('all-industry-green-office-vacant-zones-first'),areas=baseline.industrial_vacant_survey_areas,results=[];
if(f.record.session_id!==baseline.session_id)throw new Error('Changed city session');
for(const[i,bounds]of areas.entries()){const r=await f.mutate('vacant_area_'+i,'rezone_live_vacant_cells',{...bounds,source_zone:'Industrial',target_zone:'Office'});results.push({bounds,result:r});if(i%15===0)console.log(JSON.stringify({area:i,total:areas.length,changed:results.reduce((n,x)=>n+x.result.changed_vacant_cells,0)}));}
const report={at:new Date().toISOString(),authorization:'User explicitly requested all industry replaced by environmentally clean offices after adding housing.',results,changed:results.reduce((n,x)=>n+x.result.changed_vacant_cells,0),note:'Verified vacant industrial cells only; occupied buildings, homes, public facilities and original scenery preserved. Prevent vacant lots spawning more factories before occupied conversions.'};
await writeFile('artifacts/verification/all-industry-vacant-office-conversion.json',JSON.stringify(report,null,2));f.record.report=report;await f.finish();console.log(JSON.stringify({state:'completed',changed:report.changed}));

