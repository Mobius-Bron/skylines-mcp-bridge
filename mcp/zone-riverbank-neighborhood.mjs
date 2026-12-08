import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('west-riverbank-homes');
for (const [label, args] of [
  ['north', { min_x: -228, min_z: 660, max_x: -12, max_z: 688, zone: 'ResidentialLow' }],
  ['south', { min_x: -228, min_z: 512, max_x: -12, max_z: 536, zone: 'ResidentialLow' }],
  ['west', { min_x: -228, min_z: 548, max_x: -204, max_z: 652, zone: 'ResidentialLow' }],
  ['east_south', { min_x: -36, min_z: 548, max_x: -12, max_z: 556, zone: 'ResidentialLow' }],
  ['east_north', { min_x: -36, min_z: 644, max_x: -12, max_z: 648, zone: 'ResidentialLow' }],
]) {
  const result = await flow.mutate(label, 'paint_zones', args);
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
