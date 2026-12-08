import{Workflow}from'./workflow.mjs';
const flow=await Workflow.open('metro-river-tunnel-and-bridge-alternatives');
for(const[label,args]of[
 ['tunnel_east',{prefab:'Metro Track',start_x:176,start_z:536,start_node:2093,end_x:400,end_z:300,end_elevation:-24}],
 ['tunnel_cross',{prefab:'Metro Track',start_x:400,start_z:300,start_elevation:-24,end_x:-100,end_z:0,end_elevation:-12}],
 ['metro_east_portal',{prefab:'Metro Track Ground 01',start_x:176,start_z:536,start_node:2093,end_x:400,end_z:-20,end_elevation:12}],
 ['metro_bridge',{prefab:'Metro Track Ground 01',start_x:400,start_z:-20,start_elevation:12,end_x:-80,end_z:-400,end_elevation:12}],
 ['metro_west_portal',{prefab:'Metro Track Ground 01',start_x:-80,start_z:-400,start_elevation:12,end_x:-256,end_z:-528,end_node:24853}],
]){try{console.log(JSON.stringify({label,preview:await flow.mutate(label,'preview_live_network',args)}));}catch(e){console.log(JSON.stringify({label,error:e.message}));}}
await flow.finish();
