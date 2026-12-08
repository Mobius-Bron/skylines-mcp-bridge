import { randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
import {surveyBuildings} from './city-survey.mjs';
import{repairPowerGrid,repairCriticalFeeds,getCriticalFeedIds}from'./power-maintenance.mjs';

const duration = Number(process.argv[2] || 180), target = Number(process.argv[3] || 750), cashReserve = Number(process.argv[4] || 8000);
if (!Number.isInteger(duration) || duration < 10 || duration > 43200 || !Number.isInteger(target) || target < 1) throw new Error('Invalid bounded observation duration or target');
if (!Number.isInteger(cashReserve) || cashReserve < 1000 || cashReserve > 50000) throw new Error('Cash reserve must be 1000..50000');
const flow = await Workflow.open('director-' + randomUUID());
const file = path.resolve(import.meta.dirname, '../artifacts/verification/director-' + Date.now() + '.json');
const stopFile = path.resolve(import.meta.dirname, '../artifacts/director-stop');
const campaignFile = path.resolve(import.meta.dirname, '../artifacts/tax-campaign.json');
const cemeteryCampaignFile=path.resolve(import.meta.dirname,'../artifacts/cemetery-campaign.json');
let cemeteryCampaign;try{cemeteryCampaign=JSON.parse(await readFile(cemeteryCampaignFile,'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
if(cemeteryCampaign?.state==='active'&&cemeteryCampaign.session_id!==flow.record.session_id)throw new Error('Cemetery campaign belongs to another city');
let campaign;try{campaign=JSON.parse(await readFile(campaignFile,'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
if(campaign?.state==='active'&&campaign.session_id!==flow.record.session_id)throw new Error('Tax campaign belongs to another city');
const report = { started_at: new Date().toISOString(), session_id: flow.record.session_id, duration, target, cash_reserve: cashReserve, samples: [], actions: [], stop_reason: null };
let action = 0, highPower = 0, highSewage=0,highDeathAudits=0,previousWaitingDead=null,highGarbageAudits=0,lastGarbageAlerts=null,lastAudit=0,lastCampaignCheck=0;
const change = async (name, args) => {
  const result = await flow.mutate('action_' + action++, name, args);
  report.actions.push({ at: new Date().toISOString(), name, arguments: args, result });
  return result;
};
try {
  await change('set_live_milestone_guard',{enabled:true,resume_speed:3});
  await change('set_simulation', { paused: false, speed: 3 });
  const deadline = Date.now() + duration * 1000;
  while (Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, Math.min(10000, deadline - Date.now())));
    try { await readFile(stopFile); report.stop_reason = 'requested_stop_file'; break; } catch (error) { if (error.code !== 'ENOENT') throw error; }
    const [city, services, economy] = await Promise.all([queryGame('get_city_summary'), queryGame('get_city_services'), queryGame('get_economy')]);
    if (city.meta.session_id !== flow.record.session_id || city.data.city_name !== '澄湾') throw new Error('City changed; no further actions');
    const sample = { at: new Date().toISOString(), city: city.data, services: services.data, economy: economy.data };
    report.samples.push(sample);
    if(Date.now()-lastAudit>=60000){
      const audit=(await queryGame('get_live_city_audit')).data;
      sample.audit={traffic_flow_percent:audit.traffic_flow_percent,unemployment_percent:audit.unemployment_percent,workers:audit.workers,workplaces:audit.workplaces,waiting_dead:audit.waiting_dead,buried:audit.buried,burial_capacity:audit.burial_capacity,primary_students:audit.primary_students,secondary_students:audit.secondary_students,university_students:audit.university_students};lastAudit=Date.now();
      sample.audit.garbage_generation_per_week=audit.garbage_generation_per_week;
      sample.audit.garbage_effective_processing_per_week=audit.garbage_effective_processing_per_week;
      sample.audit.garbage_potential_processing_per_week_when_stocked=audit.garbage_potential_processing_per_week_when_stocked;
      try{const latest=JSON.parse(await readFile(cemeteryCampaignFile,'utf8'));if(latest.session_id!==flow.record.session_id&&latest.state==='active')throw new Error('Foreign cemetery campaign');cemeteryCampaign=latest;}catch(error){if(error.code!=='ENOENT')throw error;}
      if(cemeteryCampaign?.state==='active'){
        const facility=(await queryGame('get_live_facility_status',{building_id:cemeteryCampaign.building_id})).data;
        sample.audit.cemetery_campaign={building_id:cemeteryCampaign.building_id,...facility.deathcare,problems:facility.problems};
        if(!facility.deathcare?.emptying){cemeteryCampaign.state='stopped_external_mode_change';cemeteryCampaign.finished_at=new Date().toISOString();await writeFile(cemeteryCampaignFile,JSON.stringify(cemeteryCampaign,null,2));}
        else if(facility.deathcare.stored_bodies_buffer===0&&facility.problems.includes('EmptyingFinished')){
          await change('set_live_cemetery_emptying',{building_id:cemeteryCampaign.building_id,emptying:false});
          cemeteryCampaign.state='completed_native_emptying';cemeteryCampaign.finished_at=new Date().toISOString();cemeteryCampaign.finished_game_time=city.data.game_time;await writeFile(cemeteryCampaignFile,JSON.stringify(cemeteryCampaign,null,2));
        }
      }
      const buildings=(await surveyBuildings()).data.items.filter(b=>!['Electricity Pole','Water Pipe Junction'].includes(b.prefab));
      const utilityPattern=/(?:^|, )(?:Electricity|Water|WaterNotConnected|Sewage|SewageNotConnected)(?:,|$)/;
      const unserved=buildings.filter(b=>utilityPattern.test(b.problems)&&!b.flags.includes('BurnedDown')&&!b.flags.includes('Abandoned')&&!b.problems.includes('TurnedOff'));
      const criticalUtilities=unserved.filter(b=>/Water Tower|Water Pump|Water Outlet|Water Treatment|Metro Entrance|hospital|medicalclinic|Elementary|highschool|Fire_Station|Police Headquarters/i.test(b.prefab));
      sample.audit.utility_failure_count=unserved.length;
      sample.audit.critical_utility_failures=criticalUtilities.map(b=>({id:b.building_id,prefab:b.prefab,position:b.position,problems:b.problems}));
      const severeUtilities=unserved.length>Math.max(15,buildings.length*.02)||criticalUtilities.length>=3;
      const criticalFeedIds=await getCriticalFeedIds(flow.record.session_id);
      const terminalFailures=buildings.filter(b=>criticalFeedIds.includes(b.building_id)&&b.problems.includes('Electricity')).map(b=>b.building_id);
      if(severeUtilities||terminalFailures.length){
        if(city.data.user_paused||city.data.forced_paused||(await queryGame('get_ui_state')).data.modal_input){report.stop_reason='local_utility_alert_preserve_pause_or_modal';break;}
        if(city.data.money_display<cashReserve+6000){report.stop_reason='utility_repair_cash_reserve';break;}
        await change('set_simulation',{paused:true,speed:3});
        try{
          const grid=await repairPowerGrid('auto-power-'+randomUUID());
          const terminals=await repairCriticalFeeds('auto-feed-'+randomUUID(),terminalFailures);
          sample.audit.automatic_power_maintenance={grid,terminals};
          if(severeUtilities&&!grid.links.length&&!terminals.links.length){report.stop_reason='local_utility_distribution_alert';break;}
          await change('set_simulation',{paused:false,speed:3});
          // Existing valid services propagate through native simulation before the next minute audit.
          lastAudit=Date.now();
        }catch(error){sample.audit.automatic_power_maintenance_error=error.message;report.stop_reason='bounded_power_repair_failed';break;}
      }
      if(cemeteryCampaign?.state!=='active'&&audit.burial_capacity>0&&audit.buried>audit.burial_capacity*.85&&audit.waiting_dead<=Math.max(100,city.data.population*.003)){
        const crematories=buildings.filter(b=>b.prefab==='Crematory'&&b.flags.includes('Active')&&b.problems==='None');
        const candidates=buildings.filter(b=>b.prefab==='Cemetery'&&b.flags.includes('Active')&&b.flags.includes('CapacityFull')&&!b.flags.includes('Downgrading'));
        const nearest=b=>Math.min(...crematories.map(p=>Math.hypot(p.position.x-b.position.x,p.position.z-b.position.z)));
        candidates.sort((a,b)=>nearest(a)-nearest(b));
        if(crematories.length&&candidates.length){const selected=candidates[0];
          const before=(await queryGame('get_live_facility_status',{building_id:selected.building_id})).data;
          try{const started=await change('set_live_cemetery_emptying',{building_id:selected.building_id,emptying:true});
            if(cemeteryCampaign)await writeFile(path.resolve(import.meta.dirname,'../artifacts/verification/cemetery-history-'+Date.now()+'.json'),JSON.stringify(cemeteryCampaign,null,2));
            cemeteryCampaign={state:'active',session_id:flow.record.session_id,building_id:selected.building_id,started_at:new Date().toISOString(),started_game_time:city.data.game_time,starting_stored_bodies:before.deathcare.stored_bodies_buffer,managed_by:'city-director',native_start_result:started};
            await writeFile(cemeteryCampaignFile,JSON.stringify(cemeteryCampaign,null,2));sample.audit.started_cemetery_campaign=cemeteryCampaign;
          }catch(error){if(!/ALTERNATIVE_BURIAL_RESERVE_REQUIRED|ACTIVE_CREMATION_REQUIRED/.test(error.message))throw error;sample.audit.cemetery_reuse_blocked=error.message;}
        }
      }
      const garbageAlerts=buildings.filter(b=>/(?:^|, )Garbage(?:,|$)/.test(b.problems)).length;
      sample.audit.garbage_collection_alerts=garbageAlerts;
      sample.audit.surveyed_buildings=buildings.length;
      // Current collection failures matter even after buying fresh storage capacity.
      const garbageImproving=lastGarbageAlerts!==null&&garbageAlerts<=lastGarbageAlerts*.95;
      sample.audit.garbage_collection_trending_down=garbageImproving;
      highGarbageAudits=garbageAlerts>Math.max(30,buildings.length*.03)&&!garbageImproving?highGarbageAudits+1:0;
      lastGarbageAlerts=garbageAlerts;
      if(highGarbageAudits>=3){report.stop_reason='persistent_garbage_collection_alert';break;}
      if(audit.burial_capacity>0&&audit.buried>audit.burial_capacity*.95&&audit.waiting_dead>50){report.stop_reason='deathcare_storage_and_collection_alert';break;}
      const deathcareImproving=previousWaitingDead!==null&&audit.waiting_dead<=previousWaitingDead-Math.max(10,previousWaitingDead*.02);
      highDeathAudits=audit.waiting_dead>Math.max(200,city.data.population*.015)&&!deathcareImproving?highDeathAudits+1:0;
      previousWaitingDead=audit.waiting_dead;sample.audit.deathcare_backlog_improving=deathcareImproving;
      if(highDeathAudits>=4){report.stop_reason='persistent_deathcare_collection_alert';break;}
    }
    if(campaign?.state==='active'&&campaign.managed_by!=='tax-watcher'&&(Date.now()-lastCampaignCheck>=60000||(city.data.money_display<20000&&economy.data.cash_delta_display<0))){
      const achieved=(await queryGame('get_achievements')).data.items.some(item=>item.id===campaign.target_achievement&&item.achieved);
      if(achieved||(city.data.money_display<20000&&economy.data.cash_delta_display<0)){
        await change('set_tax_rate',{service:'Industrial',rate:campaign.restore_industrial_rate});
        campaign.state=achieved?'completed_native_achievement':'stopped_for_budget';campaign.finished_at=new Date().toISOString();campaign.finished_game_time=city.data.game_time;await writeFile(campaignFile,JSON.stringify(campaign,null,2));
      }lastCampaignCheck=Date.now();
    }
    console.log(JSON.stringify({ at: sample.at, population: city.data.population, funds: city.data.money_display, net_reporting_delta: economy.data.cash_delta_display, happiness: economy.data.happiness,
      demand: [city.data.residential_demand, city.data.commercial_demand, city.data.workplace_demand], power: [services.data.electricity_consumption, services.data.electricity_capacity], milestone: city.data.milestone }));
    if (city.data.population >= target) { report.stop_reason = 'population_target_reached'; break; }
    if (city.data.money_display < cashReserve && economy.data.cash_delta_display < 0) { report.stop_reason = 'low_cash_and_deficit'; break; }
    if (economy.data.crime_rate >= 20 || economy.data.happiness < 35 || services.data.water_pollution > 0) { report.stop_reason = 'city_quality_alert'; break; }
    if (services.data.sick > services.data.healthcare_capacity) { report.stop_reason = 'healthcare_capacity_alert'; break; }
    if(services.data.garbage_amount>=services.data.garbage_capacity*.8){
      const b=(await surveyBuildings()).data.items;
      const occupied=b.filter(x=>!['Electricity Pole','Water Pipe Junction'].includes(x.prefab));
      const alerts=occupied.filter(x=>/(?:^|, )Garbage(?:,|$)/.test(x.problems)).length;
      const processing=b.filter(x=>x.prefab==='Combustion Plant'&&x.flags.includes('Active')&&x.problems==='None');
      sample.garbage_review={stored:services.data.garbage_amount,storage:services.data.garbage_capacity,active_processing_plants:processing.length,affected_buildings:alerts,surveyed_buildings:occupied.length};
      // Long-term landfill stock is not current collection/processing capacity.
      // Require verified active combustion and a low citywide collection-alert share.
      if(!processing.length||alerts>Math.max(20,occupied.length*.1)){report.stop_reason='garbage_collection_alert';break;}
    }
    const water = economy.data.services.find(item => item.service === 'Water');
    if (services.data.water_capacity > 0 && services.data.water_consumption > services.data.water_capacity * 0.75 && water.budget_day < 100) {
      await change('set_service_budget', { service: 'Water', budget: 100, night: false });
      await change('set_service_budget', { service: 'Water', budget: 100, night: true });
    }
    highPower = services.data.electricity_consumption > services.data.electricity_capacity * 0.9 ? highPower + 1 : 0;
    if (highPower >= 2) { report.stop_reason = 'power_headroom_alert'; break; }
    highSewage=services.data.sewage_capacity>0&&services.data.sewage_accumulation>services.data.sewage_capacity*.9?highSewage+1:0;
    if(highSewage>=2){report.stop_reason='sewage_headroom_alert';break;}
    if (city.data.forced_paused) {
      // The native main-thread guardian works while simulation is forced-paused.
      // Give its close animation and simulation action time to finish before diagnosing another modal.
      let ui=(await queryGame('get_live_milestone_state')).data;
      const waitUntil=Date.now()+4000;
      while((ui.close_pending||ui.milestone_is_modal||ui.forced_paused)&&Date.now()<waitUntil){
        if(ui.modal_input&&!ui.milestone_is_top_modal&&!ui.close_pending)break;
        await new Promise(resolve=>setTimeout(resolve,200));ui=(await queryGame('get_live_milestone_state')).data;
      }
      sample.milestone_guard=ui;
      if(ui.last_error||ui.forced_paused||ui.modal_input){report.stop_reason='unrecognized_modal_pause';break;}
    }
    if (report.samples.length >= 6) {
      const recent = report.samples.slice(-6).map(item => item.city.population);
      if (Math.max(...recent) - Math.min(...recent) < 10 && city.data.residential_demand > 75) { report.stop_reason = 'housing_growth_stalled'; break; }
    }
    await writeFile(file, JSON.stringify(report, null, 2));
  }
  report.stop_reason ??= 'bounded_observation_complete';
} finally {
  try { await change('set_simulation', { paused: true, speed: 3 }); }
  catch(error){ report.finalization_error={code:error.code??'FINALIZATION_FAILED',message:error.message}; }
  try { report.paused_city = (await queryGame('get_city_summary')).data; }
  catch(error){ report.final_city_read_error={code:error.code??'FINAL_READ_FAILED',message:error.message}; }
  report.finished_at = new Date().toISOString();
  await writeFile(file, JSON.stringify(report, null, 2));
}
await flow.finish();
console.log(JSON.stringify({ report_path: file, stop_reason: report.stop_reason, final: report.paused_city, action_count: report.actions.length }, null, 2));
