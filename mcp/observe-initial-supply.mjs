import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const flow = await Workflow.open('initial-supply-observation');
const observations = [];
try {
  await flow.mutate('run', 'set_simulation', { paused: false, speed: 1 });
  for (let i = 0; i < 4; i++) {
    await new Promise(resolve => setTimeout(resolve, 3000));
    const [summary, services] = await Promise.all([queryGame('get_city_summary'), queryGame('get_city_services')]);
    observations.push({ observed_at: new Date().toISOString(), city: summary.data, services: services.data });
  }
} finally { await flow.mutate('pause', 'set_simulation', { paused: true, speed: 1 }); }
const points = [{ name: 'wind', x: 600, z: 700 }, { name: 'tower', x: 600, z: 500 }, { name: 'outlet', x: -20, z: 300 }, { name: 'east_housing', x: 460, z: 600 }, { name: 'west_housing', x: 260, z: 600 }];
const supply = [];
for (const point of points) supply.push({ ...point, ...(await queryGame('sample_utilities', { x: point.x, z: point.z })).data });
const facilities = (await queryGame('get_buildings', { min_x: -100, min_z: 200, max_x: 700, max_z: 800, limit: 100 })).data.items.filter(item => ['Wind Turbine', 'Water Tower', 'Water Outlet'].includes(item.prefab));
const zoning = (await queryGame('get_zone_cells', { min_x: 248, min_z: 308, max_x: 472, max_z: 692 })).data;
const report = { observations, supply, facilities, zone_cells: { total: zoning.total, truncated: zoning.truncated, examples: zoning.items.slice(0, 8) } };
await writeFile(path.resolve(import.meta.dirname, '../artifacts/verification/initial-supply-running.json'), JSON.stringify(report, null, 2));
await flow.finish();
console.log(JSON.stringify(report, null, 2));
