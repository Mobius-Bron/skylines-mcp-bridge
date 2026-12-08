import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city = (await queryGame('get_city_summary')).data;
if (city.city_name !== '澄湾' || !city.paused || city.money_display < 30000) throw new Error('Expected paused 澄湾 with sufficient funds');
const flow = await Workflow.open('initial-supply-buildings');
await flow.building('wind', { prefab: 'Wind Turbine', x: 600, z: 700, angle: 0 }, { budget: 600000 });
await flow.building('tower', { prefab: 'Water Tower', x: 600, z: 500, angle: 0 }, { budget: 350000 });
await flow.finish();
