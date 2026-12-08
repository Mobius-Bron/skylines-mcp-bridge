import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const saves=(await q('list_saves')).data;await writeFile('artifacts/verification/user-pause-latest-save-metadata.json',JSON.stringify(saves,null,2));console.log(JSON.stringify(saves.items?.filter(s=>JSON.stringify(s).includes('新建存档'))??saves));

