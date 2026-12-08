import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { queryGame } from './bridge-client.mjs';
const bounds = { min_x: -960, min_z: -960, max_x: 960, max_z: 960 };
const [buildings, nodes, summary] = await Promise.all([
  queryGame('get_buildings', { ...bounds, limit: 500 }),
  queryGame('get_network_nodes', { ...bounds, limit: 1000, filter: 'Water' }),
  queryGame('get_city_summary'),
]);
const facilities = buildings.data.items.filter(item => ['Wind Turbine', 'Water Tower', 'Water Outlet'].includes(item.prefab));
const report = { captured_at_utc: new Date().toISOString(), summary, facilities, water_nodes: nodes.data };
await writeFile(path.resolve(import.meta.dirname, '../artifacts/verification/utility-connections.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
