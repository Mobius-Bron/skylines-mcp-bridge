import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('outlet-site-search');
const results = [];
for (const x of [-20, -40, -60, -80, -100]) {
  for (const angle of [90, 270]) {
    const result = await flow.mutate(`outlet_${-x}_${angle}`, 'preview_building', { prefab: 'Water Outlet', x, z: 300, angle });
    results.push({ x, z: 300, angle, ...result });
  }
}
await flow.finish();
console.log(JSON.stringify(results.map(r => ({ x: r.x, z: r.z, angle: r.angle, state: r.state, native_errors: r.native_errors, production_rate: r.details?.production_rate, position: r.details?.position })), null, 2));
