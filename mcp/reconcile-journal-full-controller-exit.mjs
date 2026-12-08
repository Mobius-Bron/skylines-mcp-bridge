import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const file='artifacts/verification/director-1796714362408.json',r=JSON.parse(await readFile(file,'utf8'));
if(!r.finished_at){r.finalization_error={code:'JOURNAL_FULL_RECONNECT_OR_RESTART',observed_command_session:82386,exit_code:1,note:'Old controller process exited; its pause request was rejected before submission because primary journal was full. Original report had not reached finalization write.'};r.stop_reason='requested_stop_file_finalization_failed_primary_journal_full';r.paused_city=(await q('get_city_summary')).data;r.finished_at=new Date().toISOString();r.finished_at_note='Orchestrator finalized the report after observing process exit; this is reconciliation time, not a fabricated earlier exit timestamp.';await writeFile(file,JSON.stringify(r,null,2));}
console.log(JSON.stringify({finished_at:r.finished_at,stop_reason:r.stop_reason,city_paused:r.paused_city?.paused}));

