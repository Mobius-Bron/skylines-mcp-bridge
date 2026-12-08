import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city = (await queryGame('get_city_summary')).data;
if (!city.paused || city.money_display < 18000) throw new Error('Require paused city and reserve');
const flow = await Workflow.open('campus-japanese-garden');
await flow.network('campus_walk_access', { prefab: 'Basic Road', start_x: 176, start_z: 564, end_x: 80, end_z: 564 });
await flow.building('garden', { prefab: 'JapaneseGarden', x: 104, z: 588, angle: 180 }, { budget: 500000 });
await flow.finish();
