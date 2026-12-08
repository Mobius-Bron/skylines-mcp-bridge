import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('additional-separated-connector-processing-reserve');for(const x of[-1480,-1080])await f.building('processing_'+x,{prefab:'Combustion Plant',x,z:-1824,angle:0},{live:true,budget:3000000});await f.finish();
