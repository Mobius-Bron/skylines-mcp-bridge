import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('metro-west-bank-crossing-preview');
for(const[x,z]of[[-600,300],[-800,200],[-600,0],[-400,0],[-800,-200],[-100,0],[150,-300]])console.log(JSON.stringify({x,z,terrain:(await q('sample_terrain',{x,z})).data}));
for(const[label,a]of[
 ['a_west',{start_x:32,start_z:536,start_node:8795,end_x:-800,end_z:200,end_elevation:-12,control_x:-550,control_z:536}],
 ['a_southwest',{start_x:32,start_z:536,start_node:8795,end_x:-600,end_z:0,end_elevation:-12,control_x:-600,control_z:536}],
 ['south_plant',{prefab:'Combustion Plant',x:82,z:-840,angle:180}],
 ['south_plant_two',{prefab:'Combustion Plant',x:142,z:-660,angle:180}],
])console.log(JSON.stringify({label,preview:await f.mutate(label,a.prefab?'preview_live_building':'preview_live_network',a.prefab?a:{prefab:'Metro Track',...a})}));await f.finish();
