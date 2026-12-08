import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('firm-power-reserve-before-solar-unlock');
for(const[label,x]of[['north_coal_a',-2220],['north_coal_b',-2320]]){
 const a={prefab:'Coal Power Plant',x,z:-1216,angle:180};const p=await f.mutate(label+'_check','preview_live_building',a);console.log(JSON.stringify({label,preview:p}));if(p.state==='preview_ready')await f.building(label,a,{live:true,budget:1900000});
}
await f.finish();console.log(JSON.stringify({city:(await q('get_city_summary')).data}));
