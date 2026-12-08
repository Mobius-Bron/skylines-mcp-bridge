import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { queryGame } from './bridge-client.mjs';

const status = await queryGame('get_game_status');
const before = await queryGame('get_city_summary');
assert.equal(before.data.paused, true, 'This check only runs on an already paused city');
const args = { session_id: status.meta.session_id, request_id: randomUUID(), paused: true, speed: before.data.speed };
const submitted = await queryGame('set_simulation', args);
const reordered = Object.fromEntries(Object.entries(args).reverse());
const duplicate = await queryGame('set_simulation', reordered);
assert.equal(duplicate.data.operation_id, submitted.data.operation_id, 'Reordered identical request must deduplicate');
await assert.rejects(queryGame('set_simulation', { ...args, paused: false }), { code: 'REQUEST_ID_CONFLICT' });
await assert.rejects(queryGame('set_simulation', { ...args, session_id: 'obsolete-session', request_id: randomUUID() }), { code: 'SESSION_CHANGED' });
let operation = submitted.data;
for (let i = 0; i < 40 && ['queued', 'scheduled', 'executing'].includes(operation.state); i++) {
  await new Promise(resolve => setTimeout(resolve, 100));
  operation = (await queryGame('get_operation', { operation_id: operation.operation_id })).data;
}
assert.equal(operation.state, 'completed');
const after = await queryGame('get_city_summary');
assert.equal(after.data.paused, true);
assert.equal(after.data.money_raw, before.data.money_raw);
assert.equal(after.data.population, before.data.population);
assert.equal(after.data.simulation_frame, before.data.simulation_frame);
const result = { passed: true, tested_at_utc: new Date().toISOString(), session_id: status.meta.session_id,
  checks: ['Stable request deduplication despite JSON key order', 'Conflicting reuse rejected before execution', 'Old session rejected', 'Paused state, money, population and simulation frame unchanged'], operation, city: after.data };
await writeFile(path.resolve(import.meta.dirname, '../artifacts/verification/live-safety.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
