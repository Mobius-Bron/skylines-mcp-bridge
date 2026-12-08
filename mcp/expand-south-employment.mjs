import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city = (await queryGame('get_city_summary')).data;
if (!city.paused || city.city_name !== '澄湾' || city.money_display < 20000) throw new Error('Require paused 澄湾 and operating reserve');
if ((await queryGame('get_ui_state')).data.modal_input) throw new Error('User or modal UI active');
const flow = await Workflow.open('southern-employment-expansion');
await flow.network('west_street', { prefab: 'Basic Road', start_x: 240, start_z: 300, end_x: 240, end_z: 180 });
await flow.network('east_street', { prefab: 'Basic Road', start_x: 480, start_z: 300, end_x: 480, end_z: 180 });
await flow.network('south_street', { prefab: 'Basic Road', start_x: 240, start_z: 180, end_x: 480, end_z: 180 });
await flow.network('water_west', { prefab: 'Water Pipe', start_x: 240, start_z: 300, end_x: 240, end_z: 180 });
await flow.network('water_east', { prefab: 'Water Pipe', start_x: 480, start_z: 300, end_x: 480, end_z: 180 });
await flow.network('water_south', { prefab: 'Water Pipe', start_x: 240, start_z: 180, end_x: 480, end_z: 180 });
for (const [label, bounds, zone] of [
  ['south_jobs', { min_x: 284, min_z: 192, max_x: 436, max_z: 216 }, 'Industrial'],
  ['west_jobs', { min_x: 252, min_z: 188, max_x: 276, max_z: 252 }, 'Industrial'],
  ['east_jobs', { min_x: 444, min_z: 188, max_x: 468, max_z: 252 }, 'Industrial'],
  ['northeast_shops', { min_x: 284, min_z: 912, max_x: 348, max_z: 936 }, 'CommercialLow'],
]) {
  const result = await flow.mutate(label, 'paint_zones', { ...bounds, zone });
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
