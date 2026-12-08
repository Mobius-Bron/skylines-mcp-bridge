import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { queryGame } from './bridge-client.mjs';
const points = [];
for (const z of [300, 500, 700]) for (const x of [-800, -600, -400, -200, 0, 200, 600]) points.push({ x, z });
const terrain = [];
for (let i = 0; i < points.length; i += 4) terrain.push(...await Promise.all(points.slice(i, i + 4).map(args => queryGame('sample_terrain', args).then(r => r.data))));
const [pipes, power] = await Promise.all([
  queryGame('list_prefabs', { kind: 'network', filter: 'Pipe', limit: 100 }),
  queryGame('list_prefabs', { kind: 'network', filter: 'Power', limit: 100 }),
]);
const report = { terrain, pipes: pipes.data, power: power.data };
await writeFile(path.resolve(import.meta.dirname, '../artifacts/verification/utility-survey.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
