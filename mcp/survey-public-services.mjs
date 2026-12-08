import { queryGame } from './bridge-client.mjs';
for (const filter of ['Clinic', 'School', 'Landfill']) {
  const result = await queryGame('list_prefabs', { kind: 'building', filter, limit: 100 });
  console.log(JSON.stringify({ filter, ...result.data }, null, 2));
}
