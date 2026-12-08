import { queryGame } from './bridge-client.mjs';
for (const [x, z] of [[240,100],[360,100],[480,100],[240,180],[480,180]]) {
  console.log(JSON.stringify({ terrain: (await queryGame('sample_terrain', { x, z })).data }));
}
const bounds = { min_x: 220, min_z: 80, max_x: 500, max_z: 280 };
for (const tool of ['get_buildings','get_networks']) {
  const data = (await queryGame(tool, { ...bounds, limit: 100 })).data;
  console.log(JSON.stringify({ tool, ...data }, null, 2));
}
