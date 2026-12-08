import { Workflow } from './workflow.mjs';
const flow=await Workflow.open('two-bank-growth-followup-jobs');
for(const [label,bounds]of[
 ['southwest_industry_edge',{min_x:208,min_z:188,max_x:232,max_z:252}],
 ['southeast_industry_edge',{min_x:488,min_z:188,max_x:512,max_z:252}],
]){const result=await flow.mutate(label,'paint_zones',{...bounds,zone:'Industrial'});console.log(JSON.stringify({label,changed_cells:result.changed_cells}));}
await flow.finish();
