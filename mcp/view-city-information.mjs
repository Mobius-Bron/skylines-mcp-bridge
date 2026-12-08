import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const views = (await queryGame('list_info_views')).data.items.filter(item => item.available && item.unlocked);
const flow = await Workflow.open('information-panel-survey');
try {
  for (const view of views) {
    console.log(JSON.stringify(await flow.mutate('view_' + view.name, 'set_info_view', { mode: view.name })));
    await new Promise(resolve => setTimeout(resolve, 300));
  }
} finally { await flow.mutate('restore_view', 'set_info_view', { mode: 'None' }); }
await flow.finish();
const achievements = (await queryGame('get_achievements')).data;
console.log(JSON.stringify({ achievements_completed: achievements.items.filter(item => item.achieved).map(item => ({ id: item.id, name: item.name })) }, null, 2));
