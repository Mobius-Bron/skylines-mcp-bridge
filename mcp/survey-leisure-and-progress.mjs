import { queryGame } from './bridge-client.mjs';
for (const filter of ['Play', 'Plaza', 'Garden']) {
  const result = await queryGame('list_prefabs', { kind: 'building', filter, limit: 100 });
  console.log(JSON.stringify({ filter, items: result.data.items }, null, 2));
}
const progression = (await queryGame('get_progression')).data;
console.log(JSON.stringify({ unlocked_features: progression.features.filter(item => item.unlocked).map(item => item.name), milestones: progression.milestones.filter(item => /^Milestone\d+$/.test(item.id)).map(item => ({ name: item.name, target: item.target, unlocked: item.unlocked })) }, null, 2));
