import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('municipal-corridor-employment');
for (const [label, args] of [
  ['industry_north', { min_x: 488, min_z: 312, max_x: 632, max_z: 336, zone: 'Industrial' }],
  ['industry_south', { min_x: 488, min_z: 264, max_x: 632, max_z: 288, zone: 'Industrial' }],
  ['main_street_shop', { min_x: 200, min_z: 464, max_x: 232, max_z: 488, zone: 'CommercialLow' }],
]) {
  const result = await flow.mutate(label, 'paint_zones', args);
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
