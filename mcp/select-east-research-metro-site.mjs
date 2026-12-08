import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const f=await Workflow.open('east-research-metro-site-selection');
for(const[x,z,angle]of[[2360,624,180],[2340,624,180],[2380,624,180],[2444,100,90],[2444,-100,90],[2460,24,180],[2300,24,180],[2264,300,90],[2264,100,90]]){const a={prefab:'Metro Entrance',x,z,angle};let p;try{p=await f.mutate('candidate_'+x+'_'+z,'preview_live_building',a);}catch(e){console.log(JSON.stringify({a,error:e.message}));continue;}console.log(JSON.stringify({a,p}));if(p.state==='preview_ready'){await f.building('selected_metro',a,{live:true,budget:1500000});await f.finish();break;}}
const roads=(await q('get_networks',{min_x:-2420,min_z:-500,max_x:-1800,max_z:-80,limit:600})).data.items.filter(x=>/Road/.test(x.prefab));console.log(JSON.stringify({roads:roads.map(x=>({id:x.segment_id,a:x.start,b:x.end}))}));

