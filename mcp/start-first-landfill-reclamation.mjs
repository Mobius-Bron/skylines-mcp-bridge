import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';
const a=(await q('get_achievements')).data;if(!a.items.some(x=>x.id==='ProfessionalDumper'&&x.achieved))throw new Error('Preserve full landfills until native achievement is earned');
const f=await Workflow.open('old-east-landfill-native-emptying-and-reclamation');
console.log(JSON.stringify(await f.mutate('empty_old_east','set_live_landfill_emptying',{building_id:23753,emptying:true})));await f.finish();
