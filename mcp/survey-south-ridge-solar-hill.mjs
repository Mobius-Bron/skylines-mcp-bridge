import{queryGame as q}from'./bridge-client.mjs';
for(const p of [{x:-200,z:-2440},{x:-136,z:-2440},{x:-200,z:-2600},{x:-136,z:-2600}])console.log(JSON.stringify({p,...(await q('sample_terrain',p)).data}));
