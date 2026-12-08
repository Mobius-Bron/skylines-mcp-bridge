import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('first-neighborhood-jobs-and-homes');
await flow.network('power_industry', { prefab: 'Power Line', start_x: 520, start_z: 500, end_x: 520, end_z: 300 });
for (const [label, args] of [
  ['homes_north', { min_x: 328, min_z: 660, max_x: 436, max_z: 688, zone: 'ResidentialLow' }],
  ['shops', { min_x: 372, min_z: 508, max_x: 404, max_z: 536, zone: 'CommercialLow' }],
  ['industry', { min_x: 440, min_z: 340, max_x: 472, max_z: 404, zone: 'Industrial' }],
]) {
  const result = await flow.mutate(label, 'paint_zones', args);
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
