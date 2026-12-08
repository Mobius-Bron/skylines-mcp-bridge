import{surveyNetworks}from'./city-survey.mjs';
const s=(await surveyNetworks()).data.items.filter(x=>x.prefab==='Metro Track'||x.prefab==='Metro Station Track');
for(const id of[2093,5807,69,24853,9295,413,11957,5799])console.log(JSON.stringify({node:id,segments:s.filter(x=>x.start_node===id||x.end_node===id)}));
