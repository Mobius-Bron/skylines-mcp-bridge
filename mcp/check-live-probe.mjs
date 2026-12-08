import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { queryGame } from './bridge-client.mjs';
const primary = await queryGame('get_game_status');
const city = await queryGame('get_city_summary');
const probePath = path.join(process.env.LOCALAPPDATA, 'Colossal Order', 'Cities_Skylines', 'AutoCities', 'live-probe.json');
let probe;
for (let i = 0; i < 10; i++) {
  try { probe = await queryGame('get_live_probe_status', {}, { endpointPath: probePath }); break; }
  catch (error) {
    if (!['BRIDGE_NOT_FOUND', 'GAME_UNAVAILABLE'].includes(error.code)) throw error;
    if (i === 9) throw error;
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}
const after = await queryGame('get_game_status');
const report = { captured_at_utc: new Date().toISOString(), primary, city, probe, after,
  same_session: primary.meta.session_id === probe.meta.session_id && primary.meta.session_id === after.meta.session_id,
  same_city: city.data.city_name === probe.data.city_name,
  same_population: city.data.population === probe.data.population,
  same_funds: city.data.money_raw === probe.data.funds_raw };
await writeFile(path.resolve(import.meta.dirname, '../artifacts/verification/live-probe-' + Date.now() + '.json'), JSON.stringify(report, null, 2), { flag: 'wx' });
console.log(JSON.stringify(report, null, 2));
