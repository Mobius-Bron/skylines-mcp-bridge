import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { queryGame } from '../mcp/bridge-client.mjs';
import{surveyNetworks}from'../mcp/city-survey.mjs';

// Read-only game queries; all output goes into this repository's documentation.
const directory = path.resolve(import.meta.dirname, '../docs/城市运营/数据');
await mkdir(directory, { recursive: true });
const status = await queryGame('get_game_status');
const results = {};
for (const name of ['get_city_summary', 'get_city_services', 'get_achievements', 'get_dlcs', 'get_capabilities', 'get_economy', 'get_progression']) results[name] = await queryGame(name);
try { results.get_live_capabilities = await queryGame('get_live_capabilities'); }
catch (error) { if (!['BRIDGE_NOT_FOUND','GAME_UNAVAILABLE'].includes(error.code)) throw error; }
const network = await surveyNetworks();
const captured = new Date().toISOString();
const snapshot = { captured_at_utc: captured, status, ...results, networks: network };
await writeFile(path.join(directory, '当前状态.json'), JSON.stringify(snapshot, null, 2) + '\n');
const achievements = results.get_achievements.data;
await writeFile(path.join(directory, '成就状态.json'), JSON.stringify({ captured_at_utc: captured, ...achievements }, null, 2) + '\n');
const baselinePath = path.join(directory, '成就基线.json');
let baseline;
try { baseline = JSON.parse(await readFile(baselinePath, 'utf8')); }
catch (error) {
  if (error.code !== 'ENOENT') throw error;
  const original = JSON.parse(await readFile(path.resolve(import.meta.dirname, '../artifacts/verification/live-inspection.json'), 'utf8')).achievements;
  if (!original?.ok) throw new Error('Original achievement baseline is unavailable; do not replace it with current progress');
  baseline = { captured_at_utc: original.meta.queried_at_utc, total: original.data.total, achieved: original.data.achieved, items: original.data.items };
  await writeFile(baselinePath, JSON.stringify(baseline, null, 2) + '\n', { flag: 'wx' });
}
const baselineAchieved = new Set(baseline.items.filter(item => item.achieved).map(item => item.id));
const tableCell = text => String(text ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const rows = achievements.items.map((item, index) => `| ${index + 1} | ${tableCell(item.name)} | ${tableCell(item.id)} | ${item.achieved ? '已完成' : '未完成'} | ${item.achieved ? baselineAchieved.has(item.id) ? '首次读取时已完成' : '基线后新增，需核对触发记录' : '尚未完成'} | ${tableCell(item.description)} |`);
const localTime = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', dateStyle: 'long', timeStyle: 'medium' }).format(new Date(captured));
const markdown = `# 游戏实际成就清单\n\n读取时间：${localTime}，时区 Asia/Shanghai。数据来自游戏内平台成就只读接口。\n\n当前共 ${achievements.total} 项，已完成 ${achievements.achieved} 项，未完成 ${achievements.total - achievements.achieved} 项。首次连接基线已完成 ${baselineAchieved.size} 项。此表不代表所有条目都属于本体；DLC 归属和可完成性见 [成就进度](../成就进度.md)。\n\n| 序号 | 成就 | 平台 ID | 当前状态 | 进度归属 | 游戏实际条件说明 |\n| --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}\n`;
await writeFile(path.join(directory, '成就清单.md'), markdown);
console.log(JSON.stringify({ captured_at_utc: captured, city: results.get_city_summary.data, services: results.get_city_services.data,
  tool_count: results.get_capabilities.data.tools.length,
  live_tool_count: results.get_live_capabilities?.data.tools.length ?? 0,
  basic_road_segments: network.data.items.filter(item => item.prefab === 'Basic Road').length,
  all_road_segments: network.data.items.filter(item => /Road|Highway/.test(item.prefab)).length,
  achievements: { total: achievements.total, achieved: achievements.achieved, completed: achievements.items.filter(item => item.achieved), new_since_baseline: achievements.items.filter(item => item.achieved && !baselineAchieved.has(item.id)) },
  owned_dlcs: results.get_dlcs.data.items.filter(item => item.owned).map(item => item.name), directory }, null, 2));
