import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city = (await queryGame('get_city_summary')).data;
if (!city.paused || city.city_name !== '澄湾' || city.money_display < 22000) throw new Error('Require paused 澄湾 and operating reserve');
const ui = (await queryGame('get_ui_state')).data;
if (ui.modal_input) throw new Error('User or modal UI active');
const flow = await Workflow.open('northeast-hillside-neighborhood');
await flow.network('west_continuation', { prefab: 'Basic Road', start_x: 240, start_z: 840, end_x: 240, end_z: 900 });
await flow.network('east_street', { prefab: 'Basic Road', start_x: 480, start_z: 700, end_x: 480, end_z: 900 });
await flow.network('north_street', { prefab: 'Basic Road', start_x: 240, start_z: 900, end_x: 480, end_z: 900 });
await flow.network('water_west', { prefab: 'Water Pipe', start_x: 240, start_z: 700, end_x: 240, end_z: 900 });
await flow.network('water_east', { prefab: 'Water Pipe', start_x: 480, start_z: 700, end_x: 480, end_z: 900 });
await flow.network('water_north', { prefab: 'Water Pipe', start_x: 240, start_z: 900, end_x: 480, end_z: 900 });
await flow.network('power_outer', { prefab: 'Power Line', start_x: 560, start_z: 820, end_x: 560, end_z: 900 });
await flow.network('power_terminal', { prefab: 'Power Line', start_x: 560, start_z: 900, end_x: 520, end_z: 900 });
for (const [label, bounds] of [
  ['west_homes', { min_x: 252, min_z: 748, max_x: 276, max_z: 884 }],
  ['east_homes', { min_x: 444, min_z: 748, max_x: 468, max_z: 884 }],
  ['north_homes', { min_x: 284, min_z: 864, max_x: 436, max_z: 888 }],
]) {
  const result = await flow.mutate(label, 'paint_zones', { ...bounds, zone: 'ResidentialLow' });
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
