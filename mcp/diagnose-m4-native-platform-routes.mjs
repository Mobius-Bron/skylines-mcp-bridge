import{queryGame as q}from'./bridge-client.mjs';import{Workflow}from'./workflow.mjs';import{surveyNetworks}from'./city-survey.mjs';import{readFile,writeFile}from'node:fs/promises';
const f=await Workflow.open('m4-native-platform-route-diagnosis'),platforms=[];for(const station_id of[32380,28446,47544])platforms.push(await f.mutate('station_'+station_id,'preview_live_metro_platforms',{station_id}));
const old=new Set(JSON.parse(await readFile('artifacts/verification/owned-land-development-terrain-scout.json','utf8')).networks.filter(s=>/Metro.*Track/.test(s.prefab)).map(s=>s.segment_id));
const newTracks=(await surveyNetworks()).data.items.filter(s=>/Metro.*Track/.test(s.prefab)&&!old.has(s.segment_id));
const routes=(await q('get_live_line_routes',{line_id:218})).data;await writeFile('artifacts/verification/m4-native-platform-route-diagnosis.json',JSON.stringify({at:new Date().toISOString(),platforms,routes,new_tracks:newTracks},null,2));await f.finish();
console.log(JSON.stringify({platforms,line_length:routes.line_length,legs:routes.legs.map(l=>({index:l.index,length:l.native_path_length,new_tracks:l.route.filter(p=>newTracks.some(t=>t.segment_id===p.segment_id)).length,first:l.route.slice(0,3),last:l.route.slice(-3)}))}));

