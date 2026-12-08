import { queryGame } from './bridge-client.mjs';
for (const filter of ['Fire', 'Police', 'Cemetery', 'Park']) {
  const result = await queryGame('list_prefabs', { kind: 'building', filter, limit: 100 });
  console.log(JSON.stringify({ filter, items: result.data.items }, null, 2));
}
const views = (await queryGame('list_info_views')).data;
console.log(JSON.stringify({ info_views: views.items.filter(item => item.available && item.unlocked).map(item => item.name) }, null, 2));
