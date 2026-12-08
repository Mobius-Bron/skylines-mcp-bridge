import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{surveyNetworks,surveyBuildings}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('west-freight-tunnel-split-exit-portal-plan'),net=(await q('get_live_net_prefab',{name:'Small 4 Lane Road'})).data;if(net.min_elevation_steps*12>-36)throw new Error('Native road tunnel depth limit does not support plan');
const all=(await surveyNetworks()).data.items,b=(await surveyBuildings()).data.items;let end;for(const s of all)for(const k of['start','end'])if(s[k+'_node']===14396)end=s[k];if(!end)throw new Error('Existing Linlan interchange node absent');
let source;for(const s of all.filter(s=>/Road/.test(s.prefab)))for(const k of['start','end'])if(Math.hypot(s[k].x+2920,s[k].z+760)<.25)source=s[k+'_node'];if(!source)throw new Error('Actual coastal street endpoint missing');
const segments=[
 ['surface_approach',{prefab:'Small 4 Lane Road',start_x:-2920,start_z:-760,start_node:source,end_x:-2840,end_z:-880}],
 ['west_tunnel_portal',{prefab:'Small 4 Lane Road',start_x:-2840,start_z:-880,end_x:-2840,end_z:-1160,start_elevation:0,end_elevation:-36}],
 ['deep_tunnel_west',{prefab:'Small 4 Lane Road',start_x:-2840,start_z:-1160,end_x:-2320,end_z:-880,start_elevation:-36,end_elevation:-36}],
 ['deep_tunnel_east',{prefab:'Small 4 Lane Road',start_x:-2320,start_z:-880,end_x:-2240,end_z:-600,start_elevation:-36,end_elevation:-36}],
 ['east_tunnel_portal',{prefab:'Small 4 Lane Road',start_x:-2240,start_z:-600,end_x:-1860,end_z:-720,start_elevation:-36,end_elevation:0}],
 ['interchange_raised_connector',{prefab:'Small 4 Lane Road',start_x:-1860,start_z:-720,end_x:end.x,end_z:end.z,end_node:14396,start_elevation:0,end_elevation:12}]
];const results=[];for(const[label,args]of segments){try{results.push({label,args,preview:await f.mutate(label,'preview_live_network',args)});}catch(e){results.push({label,args,error:e.message});}}
const report={at:new Date().toISOString(),net,end,results,near_portal_buildings:b.filter(x=>(x.position.x<-2750&&x.position.z>-1180&&x.position.z<-740)||(x.position.x>-1900&&x.position.x<-1480&&x.position.z>-760&&x.position.z<-560)),note:'Planning only. Reuses existing Linlan grade-separated interchange; no original highway removal. Native tunnels at36m with a normal long portal. Must revalidate each actual connection and directed routes before use.'};await writeFile('artifacts/verification/west-coast-freight-tunnel-plan.json',JSON.stringify(report,null,2));await f.finish();console.log(JSON.stringify({net,end,results}));
