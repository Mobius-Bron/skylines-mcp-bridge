import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('industrial-power-site-search');
for (const [label, start_x, start_z, end_x, end_z] of [
  ['east_close', 520, 300, 498, 360],
  ['east_clear', 520, 300, 502, 360],
  ['west_factory', 520, 500, 424, 388],
  ['inner_clear', 520, 500, 420, 420],
]) {
  const result = await flow.mutate(label, 'preview_network', { prefab: 'Power Line', start_x, start_z, end_x, end_z });
  console.log(JSON.stringify({ label, ...result }));
}
await flow.finish();
