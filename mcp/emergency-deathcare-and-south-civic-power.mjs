import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('death-wave-capacity-and-south-civic-power-recovery');
for(const[label,x,z]of[['southgate_memorial',-2380,-2224],['northbay_memorial',-2080,344]]){
 const a={prefab:'Cemetery',x,z,angle:z>0?180:0};const p=await f.mutate(label+'_check','preview_live_building',a);console.log(JSON.stringify({label,p}));if(p.state==='preview_ready')await f.building(label,a,{live:true,budget:800000});
}
const nodes=(await q('get_network_nodes',{min_x:880,min_z:-370,max_x:1420,max_z:-270,filter:'Power Line',limit:200})).data.items;
for(const[label,lo,hi,x,z]of[['west',900,1120,1036,-344],['east',1200,1400,1236,-352]]){
 const n=nodes.filter(n=>n.position.x>=lo&&n.position.x<=hi).sort((a,b)=>Math.hypot(a.position.x-x,a.position.z-z)-Math.hypot(b.position.x-x,b.position.z-z))[0];if(!n)throw new Error('South civic power source missing '+label);
 if(Math.abs(n.position.z-z)>=8)await f.network(label+'_power_drop',{prefab:'Power Line',start_x:n.position.x,start_z:n.position.z,start_node:n.node_id,end_x:n.position.x,end_z:z},{live:true});
 if(Math.abs(n.position.x-x)>=8)await f.network(label+'_power_terminal',{prefab:'Power Line',start_x:n.position.x,start_z:z,end_x:x,end_z:z},{live:true});
}
await f.finish();
