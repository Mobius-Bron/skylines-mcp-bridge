import { queryGame } from './bridge-client.mjs';
const mode = process.argv[2] || 'city';
if (!['menu', 'city'].includes(mode)) throw new Error('Expected menu or city');
const deadline = Date.now() + 60000;
let status;
while (Date.now() < deadline) {
  try {
    status = await queryGame('get_game_status');
    if (!status.data.loading && status.data.city_loaded === (mode === 'city')) {
      console.log(JSON.stringify(status, null, 2)); process.exit(0);
    }
  } catch (error) {
    if (!['BRIDGE_NOT_FOUND', 'GAME_TIMEOUT', 'GAME_UNAVAILABLE', 'SESSION_CHANGED'].includes(error.code)) throw error;
  }
  await new Promise(resolve => setTimeout(resolve, 1000));
}
console.error(JSON.stringify({ ok: false, error: 'READY_TIMEOUT', last_status: status?.data }));
process.exitCode = 1;
