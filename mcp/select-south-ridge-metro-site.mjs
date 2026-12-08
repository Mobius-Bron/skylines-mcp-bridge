import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('south-ridge-metro-native-site-selection');
for(const[x,z,angle]of[[-500,-1776,180],[-320,-1776,180],[-240,-2024,0],[-224,-1900,270],[-580,-1976,180],[-360,-2024,0]]){const a={prefab:'Metro Entrance',x,z,angle};try{const p=await f.mutate('candidate_'+x+'_'+z,'preview_live_building',a);console.log(JSON.stringify({a,p}));if(p.state==='preview_ready'){await f.building('selected_metro',a,{live:true,budget:1500000});await f.finish();break;}}catch(e){console.log(JSON.stringify({a,error:e.message}));}}
