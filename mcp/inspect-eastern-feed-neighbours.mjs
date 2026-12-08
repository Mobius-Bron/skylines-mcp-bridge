import{queryGame as q}from'./bridge-client.mjs';const b=(await q('get_buildings',{min_x:1770,min_z:-410,max_x:1970,max_z:-230,limit:100})).data;console.log(JSON.stringify(b));
