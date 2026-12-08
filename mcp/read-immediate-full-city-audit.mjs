import{queryGame as q}from'./bridge-client.mjs';console.log(JSON.stringify((await q('get_live_city_audit')).data));
