import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const points=[];for(const p of[{x:2820,z:-300},{x:2840,z:-1100},{x:2736,z:-1104},{x:2640,z:-1748},{x:2464,z:-1780},{x:2460,z:-1748}])points.push({p,...(await q('sample_utilities',p)).data});console.log(JSON.stringify({points}));
