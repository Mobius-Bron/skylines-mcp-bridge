import { readFile } from 'node:fs/promises';
import { queryGame } from './bridge-client.mjs';
import { tools, validateArguments } from './tools.mjs';

try {
  const [name, input = '{}'] = process.argv.slice(2);
  const tool = tools.find(item => item.name === name);
  if (!tool) throw new Error('Unknown tool. Use a name from mcp/tools.mjs');
  const args = JSON.parse(input.startsWith('@') ? await readFile(input.slice(1), 'utf8') : input);
  validateArguments(tool.inputSchema, args);
  process.stdout.write(JSON.stringify(await queryGame(name, args), null, 2) + '\n');
} catch (error) {
  process.stderr.write(JSON.stringify({ ok: false, error: { code: error.code || 'INVALID_REQUEST', message: error.message } }) + '\n');
  process.exitCode = 1;
}
