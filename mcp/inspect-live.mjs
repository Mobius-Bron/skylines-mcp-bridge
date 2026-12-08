import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'autocities-live-inspection', version: '0.1.0' });
try {
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [path.join(import.meta.dirname, 'server.mjs')] }));
  const tools = await client.listTools();
  const call = async name => {
    const result = await client.callTool({ name, arguments: {} });
    if (result.isError) return { ok: false, error: JSON.parse(result.content[0].text).error };
    return result.structuredContent;
  };
  const status = await call('get_game_status');
  const [capabilities, maps, achievements, dlcs] = await Promise.all(['get_capabilities', 'list_maps', 'get_achievements', 'get_dlcs'].map(call));
  const report = { captured_at_utc: new Date().toISOString(), transport: 'real MCP STDIO to live game', tool_count: tools.tools.length, status, capabilities, maps, achievements, dlcs };
  if (status.data.city_loaded) report.city = await call('get_city_summary');
  const directory = path.resolve(import.meta.dirname, '../artifacts/verification');
  await mkdir(directory, { recursive: true });
  const reportPath = path.join(directory, 'live-inspection.json');
  await writeFile(reportPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ report_path: reportPath, tool_count: tools.tools.length, status: status.data,
    basic_maps: maps.data.items.filter(item => /^(Grand River|Foggy Hills|Cliffside Bay|NorthEurope\dFINAL|SouthEurope\dFINAL|Tropical\dFINAL)$/.test(item.map_name)),
    achievements: achievements.ok ? { total: achievements.data.total, achieved: achievements.data.achieved, examples: achievements.data.items.slice(0, 5) } : achievements,
    owned_dlc: dlcs.data.items.filter(item => item.owned).map(item => item.name) }, null, 2));
} finally { await client.close(); }
