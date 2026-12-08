import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const city=(await q('get_city_summary')).data,g=(await q('get_live_milestone_state')).data;
const natural=g.events.filter(x=>new Date(x.at_utc)>new Date('2026-12-07T14:15:30Z')&&x.action==='panel_hidden_and_forced_pause_released');
const report={at:new Date().toISOString(),city,guard:{enabled:g.guard_enabled,pending:g.close_pending,confirmed:g.confirmed_closures,error:g.last_error,natural_closures:natural,forced_paused:g.forced_paused,speed:g.speed}};
await writeFile('artifacts/verification/latest-brief-city-progress.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
