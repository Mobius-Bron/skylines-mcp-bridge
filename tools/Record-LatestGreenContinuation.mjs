import{readFile,writeFile}from'node:fs/promises';
import{queryGame as q}from'../mcp/bridge-client.mjs';
const dir='docs/城市运营/',read=n=>readFile(dir+n,'utf8'),write=(n,s)=>writeFile(dir+n,s);
const at=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',dateStyle:'long',timeStyle:'medium'}).format(new Date());
const c=(await q('get_city_summary')).data,s=(await q('get_city_services')).data,lines=(await q('get_live_transport')).data.items,m1=lines.find(l=>l.line_id===62),m2=lines.find(l=>l.line_id===48),m3=lines.find(l=>l.line_id===140),landfill=(await q('get_live_facility_status',{building_id:48007})).data;
const text=[
at+'。人口'+c.population+'，现金'+c.money_display+'，3倍速paused='+c.paused+'。供电'+s.electricity_consumption+'/'+s.electricity_capacity+'；污水'+s.sewage_accumulation+'/'+s.sewage_capacity+'。48007清运当前'+landfill.waste.stored_units+'，真实车辆'+landfill.own_vehicle_count+'。',
'核电40636正常建成于(-2748,-1476)，原生支出200000，检修道路与水管1440；640MW、Active/None，主网17680至厂区连续原生电网采样全通电。原巨石与住宅保留。100米净空被巨石保护拦截后西移；重复旧管预览被拒后复用7989；大型公建点击四格内锚点，原生偏移完整厂房，均按正常碰撞和付款。',
'10座太阳能资产现6运行4备用、6风机、1核电运行，2煤1油关闭备用。四处片区太阳能1396/17588/22017/44325保持运行。园区28402/31798/32917/33616正常关闭，先做保守减供余量校验，资产保留可恢复。焚烧厂仍污染，尚非零污染城。',
'M2候车首次下降后又回弹至6248，不能用初次结果宣布稳定解决。M3用原轨道插入南门、大学，现南湾—南岭—南门—大学贯通，6虚拟停靠、4实体站，'+m3.vehicles+'列、'+Math.round(m3.length)+'米。8次观察最终6段全ready，列车已自然载客。M1换乘等候连续1296—1451，线路100→125；当前M1/M2/M3分别'+m1.vehicles+'/'+m2.vehicles+'/'+m3.vehicles+'列。持续看成本、站点和共享隧道。',
'Eden仍锁定，前置1/6，Friendly Neighborhood31332已建；Statue of Industry已解锁未建，Official Park约8049/10000办公、Business Park3272/20000商业、Servicing Services170/300市政。Cathedral核电后29/30不同类型。',
'自动审批拒绝了一次运行最多约45住宅/400住户记录的扩大脚本，理由为超出小批试点；该脚本文件与执行输出均未生成、未执行。已只读预览具体12栋、165分配住户记录、222格，清单见下一轮高密更新待确认.md；异步确认已发，答复前不执行该批拆建。其他运营继续，城市不退出、不因等待而暂停。',
'真实截图：图片/2026-12-08_绿色转型全景.png、图片/2026-12-08_核电与公用设施园区.png。相机已恢复；此图仍见旧污染和关闭设施图标，不把它包装成零污染成果。'
].join('\n\n');
async function section(file){let md=await read(file),block='<!-- latest-firm-power-through-metro-start -->\n## 核电、贯通地铁及待确认更新\n\n'+text+'\n<!-- latest-firm-power-through-metro-end -->\n',re=/<!-- latest-firm-power-through-metro-start -->[\s\S]*?<!-- latest-firm-power-through-metro-end -->\s*/u;await write(file,re.test(md)?md.replace(re,block):md+'\n'+block);}
let handoff=await read('接续状态.md');
handoff=handoff.replace('10太阳能，2煤1油正常关闭备用，14焚烧发电仍污染。','10太阳能资产（6运行4备用）、6风机、核电40636输出640MW；2煤1油关闭，14焚烧仍污染。');
handoff=handoff.replace('M2 48已12列，M1 62保持7列，M3 140增2列。全局公交日夜150，M2/M3线路150，M1线路100，','M2 48现'+m2.vehicles+'列，M1 62现'+m1.vehicles+'列，M3 140贯通大学后'+m3.vehicles+'列。全局公交日夜150，M2/M3线路150，M1线路125，');
handoff=handoff.replace('最后Record-GreenTransition。','最后Record-GreenTransition，再Record-LatestGreenContinuation。');
await write('接续状态.md',handoff);await section('接续状态.md');await section('运营日志.md');
const ledger=JSON.parse(await read('数据/海港南湾绿色转型批次.json'));
for(const name of['green-firm-nuclear-utility-reserve','clean-firm-power-four-campus-solar-standby','m3-south-bay-university-through-service','m1-transfer-load-observed-capacity-increase']){
const r=JSON.parse(await readFile('artifacts/workflows/'+name+'.json','utf8'));let cost=0,built=0;for(const step of Object.values(r.steps)){let x=step.operation?.result;if(step.operation?.state==='completed'&&x?.state==='built'){cost+=Number(x.actual_money_delta_raw);built++;}}const row={name,state:r.state,construction_net_display:cost/100,built_operations:built,rezoned_or_new_cells:0};const i=ledger.findIndex(x=>x.name===name);if(i<0)ledger.push(row);else ledger[i]=row;
}
await write('数据/海港南湾绿色转型批次.json',JSON.stringify(ledger,null,2));
let readme=await read('README.md');
readme=readme.replace(/\| 清洁能源 \|[^\n]*\n/u,'| 清洁能源 | 10太阳能资产（6运行4备用）、6风机、核电40636稳定640MW；2煤1油关闭。焚烧发电仍污染 |\n');
await write('README.md',readme);
console.log(JSON.stringify({at,population:c.population,power:[s.electricity_consumption,s.electricity_capacity],metro_vehicles:[m1.vehicles,m2.vehicles,m3.vehicles],landfill:landfill.waste.stored_units,proposal:'pending_user_confirmation'}));

