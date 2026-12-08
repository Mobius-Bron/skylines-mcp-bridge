import{Workflow}from'./workflow.mjs';import{readFile,writeFile}from'node:fs/promises';
const f=await Workflow.open('cultural-qingyan-treatment-real-views');
for(const[label,x,z,zoom,ax,ay]of[['大学艺术文化街',-2740,-730,900,135,58],['青砚高利大厦与商务园',1110,-2580,900,135,58],['两岸污水处理',0,100,800,135,58]]){
 await f.mutate('camera_'+label,'set_camera',{x,z,angle_x:ax,angle_y:ay,zoom});await new Promise(r=>setTimeout(r,1200));const r=await f.mutate('capture_'+label,'capture_view',{});let png;
 for(let i=0;i<24;i++){try{const b=await readFile(r.path);if(b.length>24&&b.subarray(-8,-4).toString()==='IEND'){png=b;break;}}catch{}await new Promise(r=>setTimeout(r,250));}if(!png)throw new Error('Screenshot incomplete');await writeFile('docs/城市运营/图片/澄湾_'+label+'.png',png);
}
await f.finish();
