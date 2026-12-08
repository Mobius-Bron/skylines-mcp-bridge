import { queryGame } from './bridge-client.mjs';
for (const [x, z] of [[240,800],[240,900],[360,900],[480,800],[480,900]]) {
  console.log(JSON.stringify({ terrain: (await queryGame('sample_terrain', { x, z })).data }));
}
const bounds = { min_x: 220, min_z: 740, max_x: 520, max_z: 950 };
const buildings = (await queryGame('get_buildings', { ...bounds, limit: 100 })).data;
const networks = (await queryGame('get_networks', { ...bounds, limit: 100 })).data;
console.log(JSON.stringify({ buildings: buildings.items, networks: networks.items }, null, 2));
