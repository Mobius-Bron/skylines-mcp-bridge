import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { queryGame } from './bridge-client.mjs';

const status = await queryGame('get_game_status');
if (!status.data.city_loaded || status.data.loading) throw new Error('City not ready');
const [summary, tiles] = await Promise.all([queryGame('get_city_summary'), queryGame('get_map_tiles')]);
const owned = tiles.data.items.filter(item => item.owned);
const bounds = { min_x: Math.min(...owned.map(t => t.min_x)), min_z: Math.min(...owned.map(t => t.min_z)), max_x: Math.max(...owned.map(t => t.max_x)), max_z: Math.max(...owned.map(t => t.max_z)) };
const [networks, buildings, basicRoads, wind, water] = await Promise.all([
  queryGame('get_networks', { ...bounds, limit: 300 }), queryGame('get_buildings', { ...bounds, limit: 200 }),
  queryGame('list_prefabs', { kind: 'network', filter: 'Basic Road', limit: 100 }),
  queryGame('list_prefabs', { kind: 'building', filter: 'Wind', limit: 100 }),
  queryGame('list_prefabs', { kind: 'building', filter: 'Water', limit: 100 }),
]);
const report = { status, summary, tiles, networks, buildings, basicRoads, wind, water };
const directory = path.resolve(import.meta.dirname, '../artifacts/verification');
await mkdir(directory, { recursive: true });
const reportPath = path.join(directory, 'city-survey.json');
await writeFile(reportPath, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ report_path: reportPath, summary: summary.data, owned_tiles: owned, networks: networks.data, buildings: buildings.data,
  basic_roads: basicRoads.data, wind: wind.data, water: water.data }, null, 2));
