import{Workflow}from'./workflow.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('normal-wastewater-treatment-site-survey');const results=[];
for(const[x,z,angle]of[[80,200,270],[80,140,270],[80,80,270],[100,320,270],[120,260,270],[-180,260,90],[-180,160,90]]){const a={prefab:'Water Treatment Plant',x,z,angle};try{const p=await f.mutate('candidate_'+x+'_'+z,'preview_live_building',a);results.push({a,p});}catch(e){results.push({a,error:e.message});}}
await writeFile('artifacts/verification/treatment-ground-shore-candidates008.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));await f.finish();
