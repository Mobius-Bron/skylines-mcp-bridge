import{readFile,writeFile}from'node:fs/promises';import{queryGame as q}from'./bridge-client.mjs';
const s=JSON.parse(await readFile('artifacts/verification/rail-and-landmarks-survey.json','utf8'));
console.log(JSON.stringify({transport_assets:s.assets.filter(x=>/Train|Transport Tower|Stadium|Fountain|Regular Park/.test(x.name)),rail_segments:s.rails.length,east_rail_nodes:[...new Map(s.rails.flatMap(x=>['start','end'].map(k=>({id:x[k+'_node'],...x[k]}))).filter(x=>x.x>960&&x.x<2000&&x.z>250&&x.z<1050).map(x=>[x.id,x])).values()].sort((a,b)=>a.z-b.z)}));
console.log(JSON.stringify({east_tile:(await q('get_live_tiles')).data.items.find(x=>x.x===3&&x.z===2)}));
console.log(JSON.stringify({core_anchor:(await q('get_network_nodes',{min_x:479,min_z:599,max_x:481,max_z:601,filter:'Road',limit:10})).data}));
const list=(await q('list_prefabs',{kind:'building',filter:'Train',limit:100})).data;console.log(JSON.stringify({train_assets:list}));await writeFile('artifacts/verification/east-station-asset-options.json',JSON.stringify(list,null,2));
