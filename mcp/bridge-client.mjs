import { readFile } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { liveToolNames } from './live-tool-names.mjs';

export class BridgeError extends Error {
  constructor(code, message = code) { super(message); this.code = code; }
}
export function endpointPath() {
  return process.env.AUTOCITIES_BRIDGE_FILE || path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'Colossal Order', 'Cities_Skylines', 'AutoCities', 'bridge.json');
}
export async function queryGame(tool, args = {}, options = {}) {
  let endpoint;
  const defaultEndpoint = liveToolNames.has(tool) ? path.join(path.dirname(endpointPath()), 'live-tools.json') : endpointPath();
  try { endpoint = JSON.parse(await readFile(options.endpointPath || defaultEndpoint, 'utf8')); }
  catch (error) { throw new BridgeError(error.code === 'ENOENT' ? 'BRIDGE_NOT_FOUND' : 'INVALID_ENDPOINT'); }
  if (endpoint.protocol_version !== 1 || endpoint.host !== '127.0.0.1' ||
      !Number.isInteger(endpoint.port) || endpoint.port < 1 || endpoint.port > 65535 ||
      typeof endpoint.token !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(endpoint.token)) throw new BridgeError('INVALID_ENDPOINT');
  const payload = JSON.stringify({ protocol_version: 1, token: endpoint.token, tool, arguments: args }) + '\n';
  if (Buffer.byteLength(payload) > 65536) throw new BridgeError('REQUEST_TOO_LARGE');
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: '127.0.0.1', port: endpoint.port });
    const chunks = []; let size = 0, settled = false;
    const finish = (error, result) => {
      if (settled) return; settled = true; clearTimeout(timer); socket.destroy();
      error ? reject(error) : resolve(result);
    };
    const timer = setTimeout(() => finish(new BridgeError('GAME_TIMEOUT')), options.timeoutMs ?? 12000);
    socket.on('connect', () => socket.write(payload));
    socket.on('error', () => finish(new BridgeError('GAME_UNAVAILABLE')));
    socket.on('end', () => finish(new BridgeError('INCOMPLETE_RESPONSE')));
    socket.on('data', chunk => {
      size += chunk.length;
      if (size > 2 * 1024 * 1024) return finish(new BridgeError('RESPONSE_TOO_LARGE'));
      chunks.push(chunk);
      if (!chunk.includes(10)) return;
      try {
        const response = JSON.parse(Buffer.concat(chunks).toString('utf8').split('\n')[0]);
        if (!response || typeof response.ok !== 'boolean') throw new Error();
        if (!response.ok) return finish(new BridgeError(response.error?.code || 'QUERY_FAILED', response.error?.message || 'Query failed'));
        if (!response.meta || !Object.hasOwn(response, 'data')) throw new Error();
        finish(null, response);
      } catch { finish(new BridgeError('INVALID_RESPONSE')); }
    });
  });
}
