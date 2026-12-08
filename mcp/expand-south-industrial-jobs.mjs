import{Workflow}from'./workflow.mjs';
const flow=await Workflow.open('south-industrial-job-expansion');
for(const[label,bounds]of[
 ['east_industry',{min_x:172,min_z:-692,max_x:196,max_z:-548}],
 ['north_industry',{min_x:-24,min_z:-488,max_x:144,max_z:-464}],
 ['south_industry',{min_x:-84,min_z:-776,max_x:32,max_z:-752}],
]){const r=await flow.mutate(label,'paint_zones',{...bounds,zone:'Industrial'});console.log(JSON.stringify({label,changed_cells:r.changed_cells}));}
await flow.finish();
