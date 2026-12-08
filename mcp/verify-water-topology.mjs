import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { queryGame } from './bridge-client.mjs';
const bounds = { min_x: -960, min_z: -960, max_x: 960, max_z: 960 };
const [network, buildings] = await Promise.all([queryGame('get_networks', { ...bounds, limit: 1000 }), queryGame('get_buildings', { ...bounds, limit: 500 })]);
assert.equal(network.data.truncated, false);
const facilities = buildings.data.items.filter(item => ['Water Tower', 'Water Outlet'].includes(item.prefab));
const tower = facilities.find(item => item.prefab === 'Water Tower'), outlet = facilities.find(item => item.prefab === 'Water Outlet');
assert.ok(tower?.network_node_id); assert.ok(outlet?.network_node_id);
const pipes = network.data.items.filter(item => item.prefab === 'Water Pipe');
const graph = new Map();
for (const pipe of pipes) for (const [a, b] of [[pipe.start_node, pipe.end_node], [pipe.end_node, pipe.start_node]]) {
  if (!graph.has(a)) graph.set(a, new Set()); graph.get(a).add(b);
}
const queue = [[tower.network_node_id]], seen = new Set([tower.network_node_id]); let route;
while (queue.length) {
  const current = queue.shift(), last = current.at(-1);
  if (last === outlet.network_node_id) { route = current; break; }
  for (const next of graph.get(last) ?? []) if (!seen.has(next)) { seen.add(next); queue.push([...current, next]); }
}
assert.ok(route, 'Real tower and sewage connector nodes must share a permanent pipe path');
const result = { passed: true, captured_at_utc: new Date().toISOString(), tower_node: tower.network_node_id, outlet_node: outlet.network_node_id, node_path: route, permanent_pipe_segments: pipes.length, note: 'Topology proof is separate from simulated supply, electricity and capacity.' };
await writeFile(path.resolve(import.meta.dirname, '../artifacts/verification/water-topology.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
