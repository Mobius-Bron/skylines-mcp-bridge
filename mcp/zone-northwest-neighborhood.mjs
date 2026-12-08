import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('northwest-neighborhood-homes-and-shops');
for (const [label, args] of [
  ['north_homes', { min_x: -228, min_z: 860, max_x: -12, max_z: 888, zone: 'ResidentialLow' }],
  ['west_homes', { min_x: -228, min_z: 748, max_x: -204, max_z: 852, zone: 'ResidentialLow' }],
  ['south_homes', { min_x: -228, min_z: 712, max_x: -12, max_z: 740, zone: 'ResidentialLow' }],
  ['east_shops', { min_x: -36, min_z: 748, max_x: -12, max_z: 812, zone: 'CommercialLow' }],
]) {
  const result = await flow.mutate(label, 'paint_zones', args);
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
