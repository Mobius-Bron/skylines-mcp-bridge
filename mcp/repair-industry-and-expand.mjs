import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('industry-connected-and-growth');
await flow.network('power_perpendicular', { prefab: 'Power Line', start_x: 520, start_z: 364, end_x: 492, end_z: 364 });
for (const [label, args] of [
  ['homes_west', { min_x: 248, min_z: 548, max_x: 280, max_z: 684, zone: 'ResidentialLow' }],
  ['homes_north_west', { min_x: 248, min_z: 660, max_x: 324, max_z: 688, zone: 'ResidentialLow' }],
  ['shops_addition', { min_x: 340, min_z: 508, max_x: 372, max_z: 536, zone: 'CommercialLow' }],
  ['industry_south', { min_x: 320, min_z: 308, max_x: 432, max_z: 336, zone: 'Industrial' }],
]) {
  const result = await flow.mutate(label, 'paint_zones', args);
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
