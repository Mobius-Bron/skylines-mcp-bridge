import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const flow=await Workflow.open('walk-and-metro-pilot-native-preview');
for(const name of['Metro Entrance','University_EU'])console.log(JSON.stringify({prefab:(await queryGame('get_live_prefab',{name})).data}));
for(const[label,args,tool]of[
 ['campus_walk',{prefab:'Pedestrian Pavement',start_x:-2000,start_z:-166,end_x:-2000,end_z:-314},'preview_live_network'],
 ['old_metro',{prefab:'Metro Entrance',x:104,z:548,angle:0},'preview_live_building'],
 ['south_metro',{prefab:'Metro Entrance',x:-288,z:-484,angle:180},'preview_live_building'],
]){try{console.log(JSON.stringify({label,result:await flow.mutate(label,tool,args)}));}catch(e){console.log(JSON.stringify({label,error:e.message}));}}
await flow.finish();
