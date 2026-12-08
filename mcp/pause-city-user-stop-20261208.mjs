import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('user-explicit-stop-and-pause-20261208');
await f.mutate('disable_automatic_milestone_resume','set_live_milestone_guard',{enabled:false,resume_speed:3});
await f.mutate('normal_game_pause','set_simulation',{paused:true,speed:3});
const city=(await q('get_city_summary')).data;if(!city.paused||!city.user_paused)throw new Error('Pause not confirmed');
await writeFile('artifacts/verification/user-requested-final-pause-20261208.json',JSON.stringify({at:new Date().toISOString(),city,note:'Explicit user stop. Automatic simulation resume disabled. Do not restart controllers or construction until user resumes. Game kept open; no save or exit requested.'},null,2));await f.finish();console.log(JSON.stringify(city));
