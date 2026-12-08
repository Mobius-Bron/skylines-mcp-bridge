import{Workflow}from'./workflow.mjs';import{writeFile}from'node:fs/promises';
const flow=await Workflow.open('second-outlet-native-site-search');const results=[];
for(const[x,z]of[[-80,340],[-100,360],[-120,380],[-40,280],[-60,300],[-100,300]])for(const angle of[90,270]){
 try{const p=await flow.mutate('site_'+(-x)+'_'+z+'_'+angle,'preview_live_building',{prefab:'Water Outlet',x,z,angle});const r={x,z,angle,...p};results.push(r);console.log(JSON.stringify({x,z,angle,state:p.state,errors:p.native_errors,production:p.details?.production_rate,position:p.details?.position}));}
 catch(error){results.push({x,z,angle,error:error.message});console.log(JSON.stringify({x,z,angle,error:'preview_failed_see_record'}));}
}
await writeFile(new URL('../artifacts/verification/second-outlet-sites.json',import.meta.url),JSON.stringify(results,null,2));await flow.finish();
