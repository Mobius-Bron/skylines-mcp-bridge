import{queryGame as q}from'./bridge-client.mjs';
import{writeFile}from'node:fs/promises';
const all=[];for(let offset=0;;offset+=200){const d=(await q('list_prefabs',{kind:'building',offset,limit:200})).data;all.push(...d.items);if(!d.truncated)break;}
await writeFile('artifacts/verification/loaded-building-assets.json',JSON.stringify(all,null,2));
console.log(JSON.stringify(all.filter(x=>/inciner|garbage|recycl|landfill/i.test(JSON.stringify(x)))));
