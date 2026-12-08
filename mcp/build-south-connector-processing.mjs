import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('south-connector-three-incineration-plants');for(const x of[-1320,-1240,-1160])await f.building('processing_'+x,{prefab:'Combustion Plant',x,z:-1824,angle:0},{live:true,budget:3000000});await f.finish();
