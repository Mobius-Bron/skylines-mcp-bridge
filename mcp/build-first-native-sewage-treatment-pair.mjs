import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('river-treatment-first-two-native-shore-plants');
for(const[label,x,z]of[['east_bank',80,200],['west_bank',-80,-200]]){
 const args={prefab:'Water Treatment Plant',x,z,angle:270};const p=await f.mutate(label+'_check','preview_live_building',args);
 if(p.state!=='preview_ready'||p.details.production_rate!==100)throw new Error('Normally productive site required');
 const b=await f.building(label,args,{live:true,budget:1600000});f.record[label]=b.details;
}
f.record.note='Two productive natural-shore candidates follow original BuildingTool.GetShorePos and shoreline CheckSpace. Ground fallback still rejects slopes/water; no output or pollution values changed.';await f.finish();
console.log(JSON.stringify({east:f.record.east_bank,west:f.record.west_bank}));
