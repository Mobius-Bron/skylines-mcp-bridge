import{queryGame as q}from'./bridge-client.mjs';
const a=(await q('get_achievements')).data;console.log(JSON.stringify({achieved:a.achieved,completed:a.items.filter(x=>x.achieved).map(x=>({id:x.id,name:x.name})),landfill:(await q('get_live_progression_conditions',{filter:'ProfessionalDumper',limit:20})).data}));
for(const name of['Library 01','Research Library 01'])console.log(JSON.stringify({library:(await q('get_live_prefab',{name})).data}));
