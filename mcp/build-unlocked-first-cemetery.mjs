import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city=(await queryGame('get_city_summary')).data;
const prefab=(await queryGame('get_live_prefab',{name:'Cemetery'})).data;
if(!city.paused||!prefab.unlocked||city.money_display<12000)throw new Error('Require native Cemetery unlock, paused city and reserve');
const flow=await Workflow.open('first-cemetery-after-native-unlock');
await flow.mutate('milestone','dismiss_milestone',{});
// The municipal court was already built. The old 1200-population preview was
// rejected as locked; this distinct stage is conditional on the real unlock.
await flow.building('cemetery',{prefab:'Cemetery',x:704,z:340,angle:180},{live:true,budget:800000});
await flow.finish();
