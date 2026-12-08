import{queryGame as q}from'./bridge-client.mjs';const l=(await q('get_live_transport')).data.items.find(l=>l.line_id===207);console.log(JSON.stringify(l));
