import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const flow=await Workflow.open('metro-cross-river-track-survey');
const nodes=(await queryGame('get_network_nodes',{min_x:-500,min_z:-650,max_x:250,max_z:650,filter:'Metro',limit:100})).data.items;console.log(JSON.stringify({metro_nodes:nodes}));
const a=nodes.find(n=>n.node_id===8795);const south=nodes.filter(n=>n.position.z<-450&&n.prefab==='Metro Station Track').sort((a,b)=>b.position.x-a.position.x)[0];if(!a||!south)throw new Error('Actual station track endpoints missing');
for(const[label,args]of[
 ['east_descent',{prefab:'Metro Track',start_x:a.position.x,start_z:a.position.z,start_node:a.node_id,end_x:-100,end_z:0,end_elevation:-12}],
 ['west_ascent',{prefab:'Metro Track',start_x:-100,start_z:0,start_elevation:-12,end_x:south.position.x,end_z:south.position.z,end_node:south.node_id}],
 ['east_detour',{prefab:'Metro Track',start_x:a.position.x,start_z:a.position.z,start_node:a.node_id,end_x:160,end_z:300,end_elevation:-24}],
]){try{console.log(JSON.stringify({label,preview:await flow.mutate(label,'preview_live_network',args)}));}catch(e){console.log(JSON.stringify({label,error:e.message}));}}
await flow.finish();
