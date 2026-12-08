import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks}from'./city-survey.mjs';
const f=await Workflow.open('southgate-water-gap-and-transit-policies');
const nets=(await surveyNetworks()).data.items.filter(x=>x.prefab==='Water Pipe');
const nodes=[];for(const z of[-1600,-1800,-2000,-2200]){
 const cand=[];for(const s of nets)for(const k of['start','end'])if(Math.abs(s[k].z-z)<.1&&s[k].x<-2160&&s[k].x>-2620)cand.push({id:s[k+'_node'],p:s[k]});
 const n=cand.sort((a,b)=>Math.abs(a.p.x+2360)-Math.abs(b.p.x+2360))[0];if(!n)throw new Error('Missing native row node');nodes.push(n);
}
for(let i=0;i<nodes.length-1;i++){const a=nodes[i],b=nodes[i+1];await f.network('central_water_'+i,{prefab:'Water Pipe',start_x:a.p.x,start_z:a.p.z,start_node:a.id,end_x:b.p.x,end_z:b.p.z,end_node:b.id},{live:true});}
const university=await f.mutate('university_district_clear_border','create_live_district',{min_x:-2720,min_z:-810,max_x:-2200,max_z:-96,name:'云麓大学城'});
const south=await f.mutate('southgate_district','create_live_district',{min_x:-2700,min_z:-2300,max_x:-2130,max_z:-1560,name:'南门新城'});
console.log(JSON.stringify({university,south}));
for(const district_id of[120,121,122,123,124,125,126,127])console.log(JSON.stringify(await f.mutate('free_transport_'+district_id,'set_live_policy',{district_id,policy:'FreeTransport',enabled:true})));
for(const[label,district_id,policy]of[['south_freight',south.district_id,'HeavyTrafficBan'],['academic_education',university.district_id,'EducationBoost']])console.log(JSON.stringify(await f.mutate(label,'set_live_policy',{district_id,policy,enabled:true})));
const r=await f.mutate('campus_north_commerce','paint_zones',{min_x:-2460,min_z:-310,max_x:-2170,max_z:-284,zone:'CommercialHigh'});console.log(JSON.stringify({commercial_cells:r.changed_cells}));
await f.finish();
for(const[x,z]of[[-2384,-1900],[-2336,-1904]])console.log(JSON.stringify({x,z,utilities:(await q('sample_utilities',{x,z})).data}));
