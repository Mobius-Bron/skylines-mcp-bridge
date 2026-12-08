import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('developed-district-street-names-phase-two'),counts={},named=[],seen=new Set();
for(let i=0;i<120;i++){
 const all=(await surveyNetworks()).data.items,candidates=all.filter(s=>s.prefab.includes('Road')&&!s.flags.includes('Original')&&!s.flags.includes('CustomName')&&!seen.has(s.segment_id)).sort((a,b)=>a.segment_id-b.segment_id);if(!candidates.length)break;
 const s=candidates[0],x=(s.start.x+s.end.x)/2,z=(s.start.z+s.end.z)/2,prefix=x>900?'东站':z<-1500?'南门':x<-2140?'云麓':'澄新',axis=Math.abs(s.end.x-s.start.x)>Math.abs(s.end.z-s.start.z)*4?'横':Math.abs(s.end.z-s.start.z)>Math.abs(s.end.x-s.start.x)*4?'纵':'联络';
 const key=prefix+axis,n=counts[key]=(counts[key]??0)+1,name=key+String(n).padStart(2,'0')+'路';
 await f.mutate('name_'+i,'rename_road',{segment_id:s.segment_id,name});seen.add(s.segment_id);named.push({segment:s.segment_id,name});console.log(JSON.stringify({number:i+1,name,segment:s.segment_id}));
}
const a=(await q('get_achievements')).data;await writeFile('artifacts/verification/district-street-names-phase-two.json',JSON.stringify({at:new Date().toISOString(),named,centurion:a.items.find(x=>x.id==='Centurion')},null,2));await f.finish();console.log(JSON.stringify({named:named.length,centurion:a.items.find(x=>x.id==='Centurion'),achievements:a.achieved}));
