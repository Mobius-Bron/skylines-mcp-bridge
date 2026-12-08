import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { queryGame } from './bridge-client.mjs';
import { tools, validateArguments } from './tools.mjs';
import { operationToolFor } from './live-tool-names.mjs';

try {
  const [name, input = '{}'] = process.argv.slice(2);
  const tool = tools.find(item => item.name === name);
  if (!tool || tool.annotations.readOnlyHint) throw new Error('Use a mutation tool name');
  const provided = JSON.parse(input.startsWith('@') ? await readFile(input.slice(1), 'utf8') : input);
  const status = await queryGame('get_game_status');
  const args = { session_id: status.meta.session_id, request_id: randomUUID(), ...provided };
  validateArguments(tool.inputSchema, args);
  const directory = path.resolve(import.meta.dirname, '../artifacts/operations');
  await mkdir(directory, { recursive: true });
  const recordPath = path.join(directory, args.request_id + '.json');
  const record = { tool: name, arguments: args, submitted_at_utc: new Date().toISOString() };
  // Persist the exact request before sending. A timeout must not generate another ID.
  await writeFile(recordPath, JSON.stringify(record, null, 2), { flag: 'wx' });
  const submitted = await queryGame(name, args);
  record.submission = submitted;
  await writeFile(recordPath, JSON.stringify(record, null, 2));
  let operation = submitted.data;
  const deadline = Date.now() + 45000;
  while (['queued', 'scheduled', 'executing'].includes(operation.state) && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 250));
    operation = (await queryGame(operationToolFor(name), { operation_id: operation.operation_id })).data;
  }
  record.operation = operation;
  await writeFile(recordPath, JSON.stringify(record, null, 2));
  process.stdout.write(JSON.stringify({ ...operation, record_path: recordPath }, null, 2) + '\n');
  if (operation.state !== 'completed') process.exitCode = 1;
} catch (error) {
  process.stderr.write(JSON.stringify({ ok: false, error: { code: error.code || 'OPERATION_FAILED', message: error.message }, action: 'Inspect the persisted original request; do not blindly retry with a new request_id.' }) + '\n');
  process.exitCode = 1;
}
