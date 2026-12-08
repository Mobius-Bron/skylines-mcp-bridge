import{Workflow}from'./workflow.mjs';import{readFile,writeFile,mkdir}from'node:fs/promises';
const stamp=Date.now(),flow=await Workflow.open('traffic-overview-'+stamp);
await flow.mutate('camera','set_camera',{x:-500,z:0,angle_x:135,angle_y:65,zoom:2500});
await flow.mutate('traffic_view','set_info_view',{mode:'Traffic'});
await new Promise(resolve=>setTimeout(resolve,1500));
const capture=await flow.mutate('capture','capture_view',{});let png;
for(let i=0;i<20;i++){try{const b=await readFile(capture.path);if(b.length>24&&b.subarray(-8,-4).toString()==='IEND'){png=b;break;}}catch(e){if(e.code!=='ENOENT')throw e;}await new Promise(r=>setTimeout(r,250));}
if(!png)throw new Error('Screenshot not yet complete');
await mkdir(new URL('../artifacts/verification/',import.meta.url),{recursive:true});
const path=new URL('../artifacts/verification/traffic-'+stamp+'.png',import.meta.url);await writeFile(path,png,{flag:'wx'});console.log(JSON.stringify({path:path.pathname}));await flow.finish();
