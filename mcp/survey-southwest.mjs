import { queryGame } from './bridge-client.mjs';
const points = [];
for (const z of [180, 220, 300, 380]) for (const x of [0, 80, 160, 240]) points.push({ x, z });
for (let i = 0; i < points.length; i += 4) {
  const results = await Promise.all(points.slice(i, i + 4).map(point => queryGame('sample_terrain', point)));
  for (const result of results) console.log(JSON.stringify({ x: result.data.position.x, z: result.data.position.z, terrain: result.data.terrain_y, surface: result.data.surface_y, wet: result.data.surface_y - result.data.terrain_y > 1 }));
}
