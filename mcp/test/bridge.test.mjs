import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { mkdtemp, writeFile, readFile, rm, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { queryGame } from '../bridge-client.mjs';
import { operationToolFor } from '../live-tool-names.mjs';
import { tools, validateArguments } from '../tools.mjs';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const testRoot = path.resolve(import.meta.dirname, '../../artifacts/tests');
await mkdir(testRoot, { recursive: true });
async function fixture(t, handler) {
  const directory = await mkdtemp(path.join(testRoot, 'bridge-'));
  const token = randomBytes(32).toString('base64');
  const sockets = new Set();
  const server = net.createServer(socket => {
    sockets.add(socket); socket.on('close', () => sockets.delete(socket));
    let data = '';
    socket.on('data', chunk => {
      data += chunk;
      if (data.includes('\n')) handler(socket, JSON.parse(data.split('\n')[0]), token);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const endpointPath = path.join(directory, 'bridge.json');
  await writeFile(endpointPath, JSON.stringify({ protocol_version: 1, host: '127.0.0.1', port: server.address().port, token }));
  t.after(async () => {
    for (const socket of sockets) socket.destroy();
    await new Promise(resolve => server.close(resolve));
    if (!directory.startsWith(testRoot + path.sep)) throw new Error('Invalid cleanup target');
    await rm(directory, { recursive: true });
  });
  return endpointPath;
}
test('Authenticated request and UTF-8 response fragmented inside Chinese character', async t => {
  const endpointPath = await fixture(t, (socket, request, token) => {
    assert.equal(request.token, token); assert.equal(request.protocol_version, 1);
    assert.equal(request.tool, 'get_game_status');
    const payload = Buffer.from(JSON.stringify({ ok: true, meta: { session_id: 'test' }, data: { city: '澄湾' } }) + '\n');
    const split = payload.indexOf(Buffer.from('澄')) + 1;
    socket.write(payload.subarray(0, split)); setTimeout(() => socket.end(payload.subarray(split)), 5);
  });
  assert.equal((await queryGame('get_game_status', {}, { endpointPath })).data.city, '澄湾');
});

test('Primary and live operation requests use separate authenticated endpoints', async t => {
  const primary = await fixture(t, (socket, request, token) => {
    assert.equal(request.token, token); assert.equal(request.tool, 'get_game_status');
    socket.end(JSON.stringify({ok:true,meta:{session_id:'shared'},data:{source:'primary'}})+'\n');
  });
  const live = await fixture(t, (socket, request, token) => {
    assert.equal(request.token, token); assert.equal(request.tool, 'get_live_operation');
    assert.equal(request.arguments.operation_id, 'live-operation');
    socket.end(JSON.stringify({ok:true,meta:{session_id:'shared'},data:{source:'live',state:'completed'}})+'\n');
  });
  await writeFile(path.join(path.dirname(primary), 'live-tools.json'), await readFile(live));
  const previous = process.env.AUTOCITIES_BRIDGE_FILE;
  process.env.AUTOCITIES_BRIDGE_FILE = primary;
  try {
    assert.equal((await queryGame('get_game_status')).data.source,'primary');
    assert.equal((await queryGame('get_live_operation',{operation_id:'live-operation'})).data.source,'live');
  } finally {
    if(previous === undefined) delete process.env.AUTOCITIES_BRIDGE_FILE;
    else process.env.AUTOCITIES_BRIDGE_FILE=previous;
  }
});
test('Errors, truncated responses and timeouts stay distinguishable', async t => {
  const endpointPath = await fixture(t, (socket, request) => {
    if (request.tool === 'bad') socket.end('{"ok":false,"error":{"code":"CITY_NOT_READY","message":"Load city"}}\n');
    if (request.tool === 'truncated') socket.end('{"ok":true');
  });
  await assert.rejects(queryGame('bad', {}, { endpointPath }), { code: 'CITY_NOT_READY' });
  await assert.rejects(queryGame('truncated', {}, { endpointPath }), { code: 'INCOMPLETE_RESPONSE' });
  await assert.rejects(queryGame('hang', {}, { endpointPath, timeoutMs: 30 }), { code: 'GAME_TIMEOUT' });
});
test('Migrated primary writes use the live endpoint while old operation IDs keep their source',async t=>{
  const primary=await fixture(t,(socket,request)=>{assert.equal(request.tool,'get_operation');socket.end(JSON.stringify({ok:true,meta:{session_id:'shared',bridge_version:'0.2.0'},data:{state:'completed',source:'old-primary'}})+'\n');});
  const live=await fixture(t,(socket,request)=>{assert.equal(request.tool,'paint_zones');assert.equal(request.arguments.request_id,'stable-request');socket.end(JSON.stringify({ok:true,meta:{session_id:'shared',bridge_version:'0.17.0-live'},data:{operation_id:'new-live',state:'queued'}})+'\n');});
  await writeFile(path.join(path.dirname(primary),'live-tools.json'),await readFile(live));const old=process.env.AUTOCITIES_BRIDGE_FILE;process.env.AUTOCITIES_BRIDGE_FILE=primary;
  try{const response=await queryGame('paint_zones',{request_id:'stable-request'});assert.equal(operationToolFor('paint_zones',response.meta),'get_live_operation');assert.equal(operationToolFor('paint_zones',{bridge_version:'0.2.0'}),'get_operation');assert.equal((await queryGame(operationToolFor('paint_zones',{bridge_version:'0.2.0'}),{operation_id:'old-primary'})).data.source,'old-primary');}
  finally{if(old===undefined)delete process.env.AUTOCITIES_BRIDGE_FILE;else process.env.AUTOCITIES_BRIDGE_FILE=old;}
});
test('Reject non-loopback metadata and oversized requests before connecting', async t => {
  const endpointPath = await fixture(t, () => {});
  await assert.rejects(queryGame('x', { data: 'x'.repeat(66000) }, { endpointPath }), { code: 'REQUEST_TOO_LARGE' });
  await writeFile(endpointPath, JSON.stringify({ protocol_version: 1, host: 'example.org', port: 80, token: randomBytes(32).toString('base64') }));
  await assert.rejects(queryGame('x', {}, { endpointPath }), { code: 'INVALID_ENDPOINT' });
});
test('STDIO MCP handshake, discovery, schema rejection and actual tool forwarding', async t => {
  let calls = 0;
  const endpointPath = await fixture(t, (socket, request) => { calls++; socket.end(JSON.stringify({ ok: true, data: { tool: request.tool }, meta: { session_id: 'test' } }) + '\n'); });
  const transport = new StdioClientTransport({ command: process.execPath, args: [path.resolve(import.meta.dirname, '../server.mjs')], env: { ...process.env, AUTOCITIES_BRIDGE_FILE: endpointPath } });
  const client = new Client({ name: 'autocities-tests', version: '1' });
  t.after(() => client.close());
  await client.connect(transport);
  const list = await client.listTools();
  assert.equal(list.tools.length, tools.length);
  assert.equal((await client.callTool({ name: 'get_game_status', arguments: {} })).structuredContent.data.tool, 'get_game_status');
  assert.equal((await client.callTool({ name: 'new_city', arguments: {} })).isError, true);
  assert.equal(calls, 1);
});
test('Mutation schemas reject unsafe save paths and nonfinite coordinates', () => {
  const save = tools.find(t => t.name === 'save_city');
  assert.throws(() => validateArguments(save.inputSchema, { session_id: 'session', request_id: 'request_123', name: '../old' }));
  validateArguments(save.inputSchema, { session_id: 'session', request_id: 'request_123', name: '澄湾_001' });
  const camera = tools.find(t => t.name === 'set_camera');
  assert.throws(() => validateArguments(camera.inputSchema, { session_id: 'session', request_id: 'request_123', x: NaN, z: 0, angle_x: 0, angle_y: 45, zoom: 100 }));
});
