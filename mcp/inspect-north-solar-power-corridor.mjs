import{queryGame as q}from'./bridge-client.mjs';
const n=(await q('get_networks',{min_x:-2880,min_z:-1220,max_x:-2380,max_z:-980,limit:1000})).data;console.log(JSON.stringify(n.items.filter(s=>/Road|Highway|Power Line/.test(s.prefab))));
