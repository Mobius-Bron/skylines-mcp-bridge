import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('southgate-secondary-and-primary-capacity');
for(const[label,prefab,x,z,budget]of[['north_high_school','highschool_EU',-1960,-1576,2400000],['north_primary','Elementary_School_EU',-1820,-1576,1000000]]){
 const a={prefab,x,z,angle:180};const p=await f.mutate(label+'_check','preview_live_building',a);console.log(JSON.stringify({label,preview:p}));if(p.state==='preview_ready')await f.building(label,a,{live:true,budget});
}
await f.network('north_service_water',{prefab:'Water Pipe',start_x:-2160,start_z:-1600,end_x:-1660,end_z:-1600},{live:true});
const {queryGame:q}=await import('./bridge-client.mjs');
const nodes=(await q('get_network_nodes',{min_x:-2050,min_z:-1402,max_x:-1750,max_z:-1398,filter:'Power Line',limit:100})).data.items;
for(const[label,x,end_z]of[['school_power',-1960,-1460],['primary_power',-1820,-1500]]){const n=nodes.toSorted((a,b)=>Math.abs(a.position.x-x)-Math.abs(b.position.x-x))[0];if(!n)throw new Error('School power source missing');await f.network(label,{prefab:'Power Line',start_x:n.position.x,start_z:n.position.z,start_node:n.node_id,end_x:n.position.x,end_z},{live:true});}
await f.finish();
