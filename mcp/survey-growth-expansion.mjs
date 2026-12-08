import { queryGame } from './bridge-client.mjs';
for(const filter of ['Coal','Medium Road','Bus Depot'])console.log(JSON.stringify({filter,data:(await queryGame('list_prefabs',{kind:filter==='Medium Road'?'network':'building',filter,limit:40})).data}));
for(const[x,z]of[[80,-788],[160,-740],[160,-500],[-720,-840],[-720,-620],[-880,-840],[-880,-620]])console.log(JSON.stringify({terrain:(await queryGame('sample_terrain',{x,z})).data}));
const data=(await queryGame('get_networks',{min_x:-560,min_z:-950,max_x:180,max_z:-730,limit:150})).data;
console.log(JSON.stringify({south_networks:data.items.filter(s=>s.prefab==='Power Line').map(s=>({id:s.segment_id,a:s.start,b:s.end,start_node:s.start_node,end_node:s.end_node}))}));
