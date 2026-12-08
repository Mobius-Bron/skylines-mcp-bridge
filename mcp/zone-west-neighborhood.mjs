import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('west-neighborhood-homes');
for (const [label, args] of [
  ['north', { min_x: 12, min_z: 660, max_x: 204, max_z: 688, zone: 'ResidentialLow' }],
  ['south', { min_x: 12, min_z: 512, max_x: 196, max_z: 536, zone: 'ResidentialLow' }],
  ['west', { min_x: 12, min_z: 548, max_x: 36, max_z: 652, zone: 'ResidentialLow' }],
  ['east_south', { min_x: 208, min_z: 512, max_x: 232, max_z: 552, zone: 'ResidentialLow' }],
  ['east_north', { min_x: 208, min_z: 648, max_x: 232, max_z: 688, zone: 'ResidentialLow' }],
]) {
  const result = await flow.mutate(label, 'paint_zones', args);
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
