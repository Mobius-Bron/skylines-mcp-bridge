import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
if(!(await queryGame('get_city_summary')).data.paused)throw new Error('Pause before zoning');
const flow=await Workflow.open('opposite-outer-housing-and-east-infill');
for(const [label,bounds]of[
  ['west_outer',{min_x:-516,min_z:-728,max_x:-492,max_z:-284}],
  ['east_outer',{min_x:-228,min_z:-728,max_x:-204,max_z:-284}],
  ['south_outer',{min_x:-468,min_z:-776,max_x:-252,max_z:-752}],
  ['east_bank_outer',{min_x:488,min_z:748,max_x:512,max_z:884}],
  ['northeast_outer',{min_x:356,min_z:912,max_x:436,max_z:936}],
]){
 const result=await flow.mutate(label,'paint_zones',{...bounds,zone:'ResidentialLow'});
 console.log(JSON.stringify({label,changed_cells:result.changed_cells}));
}
await flow.finish();
