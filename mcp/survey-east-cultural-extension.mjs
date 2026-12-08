import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const n=(await q('get_networks',{min_x:1100,min_z:-950,max_x:1700,max_z:-380,limit:1000})).data.items;
const b=(await q('get_buildings',{min_x:1250,min_z:-850,max_x:1480,max_z:-390,limit:300})).data.items;
await writeFile('artifacts/verification/east-cultural-extension-corridors.json',JSON.stringify({n,b},null,2));console.log(JSON.stringify({n:n.filter(s=>/Road|Highway|Power Line|Train/.test(s.prefab)),b}));
