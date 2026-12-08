import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('employment-for-growing-neighborhoods');
for (const [label, args] of [
  ['industry_south_west', { min_x: 248, min_z: 308, max_x: 320, max_z: 336, zone: 'Industrial' }],
  ['industry_west', { min_x: 248, min_z: 340, max_x: 280, max_z: 436, zone: 'Industrial' }],
  ['shops', { min_x: 280, min_z: 508, max_x: 340, max_z: 536, zone: 'CommercialLow' }],
]) {
  const result = await flow.mutate(label, 'paint_zones', args);
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
