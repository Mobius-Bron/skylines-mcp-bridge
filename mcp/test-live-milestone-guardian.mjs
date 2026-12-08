import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('milestone-guardian-e2e-'+Date.now());const report={at:new Date().toISOString(),session:f.record.session_id,checks:[]};
const state=async()=>(await q('get_live_milestone_state')).data;
async function waitFor(label,predicate){const until=Date.now()+8000;let s;while(Date.now()<until){s=await state();if(predicate(s)){report.checks.push({label,passed:true,state:s});return s;}await new Promise(r=>setTimeout(r,150));}throw new Error(label+' timed out: '+JSON.stringify(s));}
try{
 await f.mutate('pause_for_test','set_simulation',{paused:true,speed:3});
 await f.mutate('guard_off','set_live_milestone_guard',{enabled:false,resume_speed:3});
 report.before=await state();
 report.opened=await f.mutate('show_real_congratulation','show_live_milestone_panel',{congratulations:true});
 await waitFor('real_registered_popup_visible',s=>s.milestone_panel_visible&&s.milestone_is_modal&&s.milestone_is_top_modal&&s.forced_paused);
 report.popup_screenshot=await f.mutate('popup_capture','capture_view',{});
 await new Promise(r=>setTimeout(r,500));
 await f.mutate('guard_on','set_live_milestone_guard',{enabled:true,resume_speed:3});
 const paused=await waitFor('native_x_closes_popup_preserves_user_pause',s=>s.confirmed_closures>report.before.confirmed_closures&&!s.milestone_panel_visible&&!s.forced_paused&&!s.modal_input&&s.user_paused);
 await f.mutate('run_test','set_simulation',{paused:false,speed:3});
 const running=await waitFor('simulation_running_before_popup',s=>!s.user_paused&&!s.forced_paused&&s.speed===3);
 await f.mutate('running_popup','show_live_milestone_panel',{congratulations:true});
 await waitFor('automatic_close_and_restore_three_times_speed',s=>s.confirmed_closures>paused.confirmed_closures&&!s.milestone_panel_visible&&!s.forced_paused&&!s.modal_input&&!s.user_paused&&s.speed===3&&s.simulation_frame>running.simulation_frame+100);
 await f.mutate('open_manual_progression','show_live_milestone_panel',{congratulations:false});
 await new Promise(r=>setTimeout(r,900));const manual=await state();if(!manual.milestone_panel_visible||manual.milestone_is_modal)throw new Error('Guard changed manually opened progression page');report.checks.push({label:'manual_progression_page_left_open',passed:true,state:manual});
 await f.mutate('explicit_manual_x','dismiss_live_milestone',{});
 report.after=await waitFor('explicit_native_x_and_simulation_verified',s=>!s.close_pending&&s.confirmed_closures>manual.confirmed_closures&&!s.milestone_panel_visible&&!s.forced_paused&&!s.modal_input&&!s.user_paused&&s.speed===3);
 report.passed=true;await f.finish();
}catch(error){report.passed=false;report.error=error.message;throw error;}
finally{await writeFile('artifacts/verification/milestone-guardian-native-e2e.json',JSON.stringify(report,null,2));}
console.log(JSON.stringify({passed:report.passed,checks:report.checks.map(x=>x.label),confirmed_closures:report.after.confirmed_closures,popup_screenshot:report.popup_screenshot,final:report.after}));
