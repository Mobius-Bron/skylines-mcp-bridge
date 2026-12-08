import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';

const city = (await queryGame('get_city_summary')).data;
if (!city.paused || city.city_name !== '澄湾' || city.money_display < 16000) throw new Error('Require paused 澄湾 and operating reserve');
const flow = await Workflow.open('fourth-wind-east-reserve');
await flow.building('wind', { prefab: 'Wind Turbine', x: 860, z: 560, angle: 0 }, { budget: 600000 });
await flow.network('east_offset', { prefab: 'Power Line', start_x: 860, start_z: 820, end_x: 920, end_z: 820 });
await flow.network('east_trunk', { prefab: 'Power Line', start_x: 920, start_z: 820, end_x: 920, end_z: 560 });
await flow.network('terminal', { prefab: 'Power Line', start_x: 920, start_z: 560, end_x: 900, end_z: 560 });
await flow.finish();
