import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';import{surveyNetworks,surveyBuildings}from'./city-survey.mjs';import{writeFile}from'node:fs/promises';
const returning=process.argv[2]==='return';
const flow=await Workflow.open(returning?'cross-river-return-small-four-lane':'cross-river-corridor-small-four-lane');
const ui=(await queryGame('get_ui_state')).data;
if(ui.milestone_panel_visible)await flow.mutate('milestone','dismiss_milestone',{});else if(ui.modal_input)throw new Error('User/modal UI active');
await flow.mutate('construction_pause','set_simulation',{paused:true,speed:3});
const beforeCity=(await queryGame('get_city_summary')).data,beforeAudit=(await queryGame('get_live_city_audit')).data,beforeBuildings=(await surveyBuildings()).data.items;
const roads=(await surveyNetworks()).data.items.filter(s=>s.prefab==='Highway'||s.prefab.startsWith('Basic Road')||s.prefab.startsWith('Small 4 Lane Road'));
const graph=new Map();const edge=(a,b,s)=>{if(!graph.has(a))graph.set(a,[]);graph.get(a).push({next:b,s,cost:Math.hypot(s.end.x-s.start.x,s.end.z-s.start.z)});};
for(const s of roads){if(s.prefab==='Highway'){if(s.flags.includes('Invert'))edge(s.end_node,s.start_node,s);else edge(s.start_node,s.end_node,s);}else{edge(s.start_node,s.end_node,s);edge(s.end_node,s.start_node,s);}}
const queue=[{node:returning?17500:9971,cost:0,path:[]}],seen=new Set();let route;
while(queue.length){queue.sort((a,b)=>a.cost-b.cost);const item=queue.shift();if(seen.has(item.node))continue;seen.add(item.node);if(item.node===(returning?22760:8924)){route=item.path;break;}for(const e of graph.get(item.node)??[])if(!seen.has(e.next))queue.push({node:e.next,cost:item.cost+e.cost,path:[...item.path,e.s]});}
if(!route)throw new Error('Existing north-south directed road route missing');
const report={started_at:new Date().toISOString(),session:flow.record.session_id,before_city:beforeCity,before_traffic_flow:beforeAudit.traffic_flow_percent,upgraded:[],rejected:[],actual_cost_raw:0};
for(const s of route.filter(s=>s.prefab.startsWith('Basic Road'))){
 const label='segment_'+s.segment_id,preview=await flow.mutate(label+'_preview','preview_live_road_upgrade',{segment_id:s.segment_id,prefab:'Small 4 Lane Road'});
 if(preview.state!=='preview_ready'){report.rejected.push({segment:s.segment_id,preview});continue;}
 if(report.actual_cost_raw+Math.max(0,preview.cost_raw)>2000000)throw new Error('Corridor budget cap reached');
 const built=await flow.mutate(label+'_apply','apply_live_construction',{preview_id:preview.preview_id,max_cost_raw:Math.max(0,preview.cost_raw)});
 const readback=(await surveyNetworks()).data.items.find(x=>x.segment_id===built.details.segment);
 if(!readback?.prefab.startsWith('Small 4 Lane Road'))throw new Error('Road upgrade permanent readback failed');
 report.actual_cost_raw+=Number(built.actual_money_delta_raw);report.upgraded.push({old_id:s.segment_id,new_id:readback.segment_id,prefab:readback.prefab,delta_raw:built.actual_money_delta_raw});
 console.log(JSON.stringify(report.upgraded.at(-1)));
}
const afterBuildings=(await surveyBuildings()).data.items,afterIds=new Set(afterBuildings.map(b=>b.building_id));
report.removed_buildings=beforeBuildings.filter(b=>!afterIds.has(b.building_id)).map(b=>({id:b.building_id,prefab:b.prefab,position:b.position}));
report.after_city=(await queryGame('get_city_summary')).data;
await writeFile(new URL(returning?'../artifacts/verification/corridor-upgrade-return.json':'../artifacts/verification/corridor-upgrade.json',import.meta.url),JSON.stringify(report,null,2));
await flow.finish();console.log(JSON.stringify({upgraded:report.upgraded.length,rejected:report.rejected.length,cost:report.actual_cost_raw/100,removed_buildings:report.removed_buildings,after_city:report.after_city},null,2));
