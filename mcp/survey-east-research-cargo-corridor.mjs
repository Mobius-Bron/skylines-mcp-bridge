import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const old=JSON.parse(await readFile('artifacts/verification/rail-and-landmarks-survey.json','utf8'));
const nodes=[...new Map(old.rails.flatMap(s=>['start','end'].map(k=>({id:s[k+'_node'],...s[k]}))).filter(n=>n.x>1500&&n.x<2900&&n.z>-960&&n.z<500).map(n=>[n.id,n])).values()].sort((a,b)=>a.z-b.z);
const samples=[];for(const[x,z]of[[2080,-200],[2120,-200],[2240,-400],[2800,-400],[2240,600],[2800,600],[2440,200]])samples.push({x,z,...(await q('sample_terrain',{x,z})).data});
const r={at:new Date().toISOString(),original_rail_nodes:nodes,samples};await writeFile('artifacts/verification/east-research-cargo-corridor.json',JSON.stringify(r,null,2));console.log(JSON.stringify(r));
console.log(JSON.stringify({cargo_prefab:(await q('get_live_prefab',{name:'Cargo Center'})).data}));
