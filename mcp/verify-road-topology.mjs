import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { queryGame } from './bridge-client.mjs';
const snapshot = (await queryGame('get_networks', { min_x: -960, min_z: -960, max_x: 960, max_z: 960, limit: 1000 })).data;
assert.equal(snapshot.truncated, false);
const segments = snapshot.items.filter(item => ['Basic Road', 'Highway'].includes(item.prefab));
const graph = new Map();
function edge(a, b) { if (!graph.has(a)) graph.set(a, new Set()); graph.get(a).add(b); }
for (const segment of segments) {
  if (segment.prefab === 'Basic Road') { edge(segment.start_node, segment.end_node); edge(segment.end_node, segment.start_node); }
  else if (segment.flags.includes('Invert')) edge(segment.end_node, segment.start_node);
  else edge(segment.start_node, segment.end_node);
}
function route(start, end) {
  const queue = [[start]], seen = new Set([start]);
  while (queue.length) {
    const current = queue.shift(), last = current.at(-1);
    if (last === end) return current;
    for (const next of graph.get(last) ?? []) if (!seen.has(next)) { seen.add(next); queue.push([...current, next]); }
  }
  return null;
}
const junction = segments.flatMap(s => [{ id: s.start_node, ...s.start }, { id: s.end_node, ...s.end }]).find(p => Math.hypot(p.x - 240, p.z - 700) < 0.25)?.id;
assert.ok(junction, 'Main junction exists');
const incoming = route(14564, junction), outgoing = route(junction, 10012);
assert.ok(incoming, 'Incoming highway reaches real town nodes'); assert.ok(outgoing, 'Town reaches outgoing highway in correct direction');
const summary = (await queryGame('get_city_summary')).data;
const report = { passed: true, session_id: snapshot.session_id, main_junction: junction, incoming_node_path: incoming, outgoing_node_path: outgoing, road_segments: segments.length,
  initial_funds: 70000, remaining_funds: summary.money_display, total_spent: 70000 - summary.money_display, note: 'Directed graph of permanent nodes and segments; long-term vehicle routing still requires simulation observation.' };
await writeFile(path.resolve(import.meta.dirname, '../artifacts/verification/road-topology.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
