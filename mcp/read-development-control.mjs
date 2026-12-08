import {queryGame}from'./bridge-client.mjs';
for(const name of ['get_live_capabilities','get_live_city_metrics','get_live_districts','get_live_tiles','get_live_transport']){
 const result=await queryGame(name);console.log(JSON.stringify({tool:name,data:result.data,version:result.meta.bridge_version}));
}
const policies=(await queryGame('get_live_policies')).data.items.filter(p=>p.available&&p.unlocked);
console.log(JSON.stringify({available_policies:policies}));
