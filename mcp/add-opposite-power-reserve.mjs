import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city=(await queryGame('get_city_summary')).data;
if(!city.paused||city.money_display<10000)throw new Error('Require paused city and funds');
const flow=await Workflow.open('opposite-bank-second-wind');
await flow.building('wind',{prefab:'Wind Turbine',x:-800,z:-500,angle:0},{budget:600000});
await flow.network('west_branch',{prefab:'Power Line',start_x:-650,start_z:-540,end_x:-800,end_z:-540});
await flow.finish();
