import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';import{queryGame}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const flow=await Workflow.open('real-city-street-naming-plan');const counts={},named=[],seen=new Set();
function prefix(s){const x=(s.start.x+s.end.x)/2,z=(s.start.z+s.end.z)/2;return z<-950?'产业':x<-1680?'青岚':x<-1000?'林岚':x<-560?'林岸':z<0?'南岸':'澄湾';}
for(let i=0;i<110;i++){
 const all=(await surveyNetworks()).data.items;
 const candidates=all.filter(s=>(s.prefab.includes('Road')||s.prefab.startsWith('HighwayRamp'))&&!s.flags.includes('Original')&&!s.flags.includes('CustomName')&&!seen.has(s.segment_id)).sort((a,b)=>a.segment_id-b.segment_id);
 if(!candidates.length)break;const s=candidates[0],p=prefix(s),dx=Math.abs(s.end.x-s.start.x),dz=Math.abs(s.end.z-s.start.z),direction=dx>dz*4?'横':dz>dx*4?'纵':'联络';
 const key=p+direction,n=counts[key]=(counts[key]??0)+1,name=p+direction+String(n).padStart(2,'0')+'路';
 const result=await flow.mutate('street_'+i,'rename_road',{segment_id:s.segment_id,name});seen.add(s.segment_id);named.push({segment:s.segment_id,name,result});
 console.log(JSON.stringify({street:i+1,segment:s.segment_id,name}));
 if((i+1)%10===0){const a=(await queryGame('get_achievements')).data;const complete=a.items.some(x=>x.id==='Centurion'&&x.achieved);console.log(JSON.stringify({centurion:complete,achieved:a.achieved}));if(complete)break;}
}
await writeFile(new URL('../artifacts/verification/city-street-names.json',import.meta.url),JSON.stringify({at:new Date().toISOString(),named,note:'Each next selection was re-read after native whole-road naming; existing custom names were preserved.'},null,2));await flow.finish();
