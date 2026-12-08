import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
import {surveyBuildings}from'./city-survey.mjs';
const duration = Number(process.argv[2] || 30), speed = Number(process.argv[3] || 1);
if (!Number.isInteger(duration) || duration < 5 || duration > 50 || ![1, 2, 3].includes(speed)) throw new Error('Use duration 5..50 seconds and speed 1..3');
const flow = await Workflow.open('observe-' + randomUUID());
const samples = [];
try {
  await flow.mutate('run', 'set_simulation', { paused: false, speed });
  const deadline = Date.now() + duration * 1000;
  while (Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, Math.min(5000, deadline - Date.now())));
    const [city, services] = await Promise.all([queryGame('get_city_summary'), queryGame('get_city_services')]);
    const sample = { observed_at: new Date().toISOString(), city: city.data, services: services.data };
    samples.push(sample);
    console.log(JSON.stringify({ at: sample.observed_at, population: city.data.population, money: city.data.money_display, demand: [city.data.residential_demand, city.data.commercial_demand, city.data.workplace_demand], milestone: city.data.milestone,
      electricity: [services.data.electricity_consumption, services.data.electricity_capacity], water: [services.data.water_consumption, services.data.water_capacity], sewage: [services.data.sewage_accumulation, services.data.sewage_capacity] }));
  }
} finally { await flow.mutate('pause', 'set_simulation', { paused: true, speed }); }
const buildings = (await surveyBuildings()).data;
const achievements = (await queryGame('get_achievements')).data;
const finalCity = (await queryGame('get_city_summary')).data;
const report = { duration, speed, samples, final_city: finalCity, buildings, achievements };
const reportPath = path.resolve(import.meta.dirname, '../artifacts/verification/observation-' + Date.now() + '.json');
await writeFile(reportPath, JSON.stringify(report, null, 2));
await flow.finish();
const relevant = buildings.items.filter(item => !['Electricity Pole', 'Water Pipe Junction'].includes(item.prefab));
const civicNames = new Set(['medicalclinicEU', 'Elementary_School_EU', 'Landfill Site', 'Wind Turbine', 'Water Tower', 'Water Outlet']);
console.log(JSON.stringify({ report_path: reportPath, final_city: finalCity, total_buildings_in_survey: buildings.total,
  civic_services: relevant.filter(item => civicNames.has(item.prefab)).map(item => ({ id: item.building_id, prefab: item.prefab, flags: item.flags, problems: item.problems })),
  problem_buildings: relevant.filter(item => item.problems !== 'None').map(item => ({ id: item.building_id, prefab: item.prefab, position: item.position, problems: item.problems })),
  achievements_completed: achievements.items.filter(item => item.achieved).map(item => item.id) }, null, 2));
