import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('fourth-sewage-shore-alternatives');let built=false;
for(const[label,x,z]of[['shore1',-60,280],['shore2',-60,240],['shore3',-20,240],['shore4',20,260]]){
 const a={prefab:'Water Outlet',x,z,angle:270};try{const p=await f.mutate(label,'preview_live_building',a);console.log(JSON.stringify({label,preview:p}));if(p.state==='preview_ready'&&p.details.production_rate===100){console.log(JSON.stringify({usable_site:a}));built=true;break;}}catch(e){console.log(JSON.stringify({label,error:e.message}));}
}
if(!built)for(const night of[false,true])await f.mutate('temporary_water_budget_'+night,'set_service_budget',{service:'Water',budget:125,night});
await f.finish();
