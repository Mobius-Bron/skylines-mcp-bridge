import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city=(await queryGame('get_city_summary')).data;
if(city.city_name!=='澄湾'||city.money_display<16000)throw new Error('Retain expansion cash after school');
if((await queryGame('get_ui_state')).data.modal_input)throw new Error('User/modal UI active');
const flow=await Workflow.open('opposite-local-primary-school');
await flow.building('primary_school',{prefab:'Elementary_School_EU',x:-456,z:-384,angle:270},{live:true,budget:1000000});
await flow.finish();
