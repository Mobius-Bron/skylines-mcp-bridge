import{queryGame as q}from'./bridge-client.mjs';for(const z of[-1800,-1940,-2060,-2180,-2280])console.log(JSON.stringify({z,...(await q('sample_terrain',{x:2800,z})).data}));
