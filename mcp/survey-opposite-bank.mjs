import { queryGame } from './bridge-client.mjs';
import { writeFile } from 'node:fs/promises';
const coords = [-880,-660,-440,-220,0,220,440,660,880];
const points = [];
for (const z of [...coords].reverse()) {
  let line = `${z}`.padStart(5) + ' ';
  for (const x of coords) {
    const point = (await queryGame('sample_terrain', { x,z })).data;
    points.push({ x,z,...point });
    line += point.surface_y - point.terrain_y > 0.5 ? '~ ' : '. ';
  }
  console.log(line);
}
console.log('  x  ' + coords.join(' '));
const networks = (await queryGame('get_networks', { min_x:-960,min_z:-960,max_x:960,max_z:960,limit:1000 })).data;
const highways = networks.items.filter(item => item.prefab === 'Highway');
console.log(JSON.stringify({ highways },null,2));
await writeFile(new URL('../artifacts/verification/opposite-bank-survey.json', import.meta.url), JSON.stringify({ at:new Date().toISOString(),points,highways },null,2));
