import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('water-offset-site-search');
const routes = [
  ['tower_side', 560, 550, 480, 550],
  ['town_crossing', 480, 550, 240, 550],
  ['interior', 460, 650, 260, 650],
  ['outer_side', 560, 550, 560, 450],
  ['clear_land', 700, 400, 800, 400],
];
for (const [label, start_x, start_z, end_x, end_z] of routes) {
  const result = await flow.mutate(label, 'preview_network', { prefab: 'Water Pipe', start_x, start_z, end_x, end_z });
  console.log(JSON.stringify({ label, ...result }));
}
await flow.finish();
