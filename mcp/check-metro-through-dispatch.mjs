import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const out=[];for(const line_id of[48,62,74,134])out.push((await q('get_live_line_paths',{line_id})).data);await writeFile('artifacts/verification/metro-through-early-dispatch-check.json',JSON.stringify({at:new Date().toISOString(),out},null,2));console.log(JSON.stringify(out));
