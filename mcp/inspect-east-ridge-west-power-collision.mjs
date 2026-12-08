import{queryGame as q}from'./bridge-client.mjs';
console.log(JSON.stringify({b:(await q('get_buildings',{min_x:75,min_z:-2820,max_x:170,max_z:-1860,limit:200})).data.items,n:(await q('get_networks',{min_x:70,min_z:-2840,max_x:180,max_z:-1840,limit:500})).data.items.filter(s=>/Road|Power|Train|Highway/.test(s.prefab))}));
