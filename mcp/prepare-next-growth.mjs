import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city = (await queryGame('get_city_summary')).data;
if (!city.paused || city.money_display < 12000) throw new Error('Pause and retain adequate reserve');
const flow = await Workflow.open('third-wind-and-infill-housing');
await flow.building('wind', { prefab: 'Wind Turbine', x: 860, z: 740, angle: 0 }, { budget: 600000 });
await flow.network('hill_line', { prefab: 'Power Line', start_x: 740, start_z: 820, end_x: 860, end_z: 820 });
await flow.network('terminal', { prefab: 'Power Line', start_x: 860, start_z: 820, end_x: 860, end_z: 780 });
for (const [label, args] of [
  ['north_west_outer', { min_x: 12, min_z: 712, max_x: 228, max_z: 740, zone: 'ResidentialLow' }],
  ['west_outer_south', { min_x: -36, min_z: 512, max_x: -12, max_z: 548, zone: 'ResidentialLow' }],
  ['west_outer_north', { min_x: -36, min_z: 648, max_x: -12, max_z: 684, zone: 'ResidentialLow' }],
  ['east_outer_south', { min_x: 488, min_z: 512, max_x: 512, max_z: 604, zone: 'ResidentialLow' }],
  ['school_lane_homes', { min_x: 140, min_z: 576, max_x: 164, max_z: 624, zone: 'ResidentialLow' }],
]) {
  const result = await flow.mutate(label, 'paint_zones', args);
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
