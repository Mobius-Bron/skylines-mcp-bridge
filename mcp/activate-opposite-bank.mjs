import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
if (!(await queryGame('get_city_summary')).data.paused) throw new Error('Pause before construction');
const flow=await Workflow.open('opposite-bank-power-and-zoning');
// The first diagonal preview was rejected without construction. The separate north-route
// workflow supplies the campus; preserve that rejected preview rather than replay it.
for (const [label,bounds,zone] of [
  ['south_homes',{min_x:-468,min_z:-728,max_x:-252,max_z:-704},'ResidentialLow'],
  ['west_south_homes',{min_x:-468,min_z:-692,max_x:-444,max_z:-556},'ResidentialLow'],
  ['east_south_homes',{min_x:-276,min_z:-692,max_x:-252,max_z:-556},'ResidentialLow'],
  ['west_north_homes',{min_x:-468,min_z:-480,max_x:-444,max_z:-416},'ResidentialLow'],
  ['west_upper_homes',{min_x:-468,min_z:-352,max_x:-444,max_z:-284},'ResidentialLow'],
  ['north_homes',{min_x:-432,min_z:-296,max_x:-284,max_z:-272},'ResidentialLow'],
  ['east_north_homes',{min_x:-276,min_z:-480,max_x:-252,max_z:-308},'ResidentialLow'],
  ['main_street_shops',{min_x:-228,min_z:-400,max_x:-204,max_z:-348},'CommercialLow'],
  ['east_bank_jobs',{min_x:284,min_z:144,max_x:436,max_z:168},'Industrial'],
]) {
  const result=await flow.mutate(label,'paint_zones',{...bounds,zone});
  console.log(JSON.stringify({label,changed_cells:result.changed_cells}));
}
for(const service of ['PoliceDepartment','Water']) for(const night of [false,true])
  await flow.mutate(service+'_'+night,'set_service_budget',{service,budget:service==='Water'?75:100,night});
await flow.finish();
