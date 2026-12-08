import{queryGame}from'../mcp/bridge-client.mjs';import{surveyBuildings}from'../mcp/city-survey.mjs';import{writeFile,mkdir}from'node:fs/promises';
const result={captured_at_utc:new Date().toISOString()};
for(const name of['get_city_summary','get_economy','get_city_services','get_live_city_audit','get_live_city_metrics','get_live_transport','get_live_loans','get_live_districts','get_live_tiles','get_achievements'])result[name]=await queryGame(name);
result.buildings=await surveyBuildings();
const c=result.get_city_summary.data,e=result.get_economy.data,s=result.get_city_services.data,a=result.get_live_city_audit.data,m=result.get_live_city_metrics.data,t=result.get_live_transport.data.items.filter(x=>x.complete&&!x.flags.includes('Temporary'));
const workforce=a.education_employment_native.reduce((n,x)=>n+x.m_finalEligibleWorkers,0),unemployed=a.education_employment_native.reduce((n,x)=>n+x.m_finalUnemployed,0);
const debt=result.get_live_loans.data.items.filter(x=>x.active).reduce((n,x)=>n+x.amount_left_raw/100,0),owned=result.get_live_tiles.data.items.filter(x=>x.owned).length;
const problems=result.buildings.data.items.filter(x=>x.problems!=='None');const fmt=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2});
const ratio=(use,cap)=>cap?`${fmt(use)} / ${fmt(cap)}（${fmt(use/cap*100)}%）`:`${fmt(use)} / 0`;
const rows=[
 ['人口',fmt(c.population),'按需求扩张，不能单看人口判断城市质量'],
 ['住宅/商业/岗位需求',[c.residential_demand,c.commercial_demand,c.workplace_demand].join(' / '),'游戏原始需求值；岗位高时优先增加合适就业'],
 ['现金与报告净额',`${fmt(c.money_display)}；净额 ${fmt(e.cash_delta_display)}`,'原生财政报告周期；贷款和里程碑奖励另记，不当成税收增长'],
 ['未偿贷款本金',fmt(debt),'真实银行负债，需同时看利息与还款'],
 ['失业率',`${e.unemployment}%`,e.unemployment>10?'当前重点问题':'在自定10%目标以内'],
 ['劳动力与岗位',`${fmt(workforce)}名合资格劳动力；${fmt(a.workplaces)}个岗位；${fmt(unemployed)}人失业`,'快照存在原生报告期差异；同时检查学历匹配'],
 ['学历分组失业',a.education_employment_native.map((x,i)=>`${i}级：${x.m_finalUnemployed}/${x.m_finalEligibleWorkers}`).join('；'),'0/1/2/3级依次为未受教育、小学、高中、大学'],
 ['平均交通流量',`${fmt(a.traffic_flow_percent)}%`,'自定整体目标85%以上；还需结合热点、队列与出行路径'],
 ['公共交通',`${t.filter(x=>x.transport_info==='Bus').length}条公交线、${t.filter(x=>x.transport_info==='Metro').length}条地铁线，${t.reduce((n,l)=>n+l.vehicles,0)}辆在册车辆`,'排除临时编辑线；闭环、派车和载客分别核验'],
 ['公共交通居民客流原生均值',fmt(t.reduce((n,l)=>n+(l.resident_passengers_native_average??0),0)),'保留原生均值口径，不擅自换算成每周乘客'],
 ['电力',ratio(s.electricity_consumption,s.electricity_capacity),'核对实际出力、燃料、两岸互联和末端供应'],
 ['供水',ratio(s.water_consumption,s.water_capacity),'容量余量与位置覆盖分开检查'],
 ['排污',ratio(s.sewage_accumulation,s.sewage_capacity),'超过90%前补排污能力'],
 ['垃圾储量',ratio(s.garbage_amount,s.garbage_capacity),'长期填埋存量；超过80%时同时核验焚烧厂、车辆及受影响建筑占比，不能单独当成收运能力'],
 ['垃圾周产量/实际处理/充分库存下能力',`${fmt(a.garbage_generation_per_week)} / ${fmt(a.garbage_effective_processing_per_week)} / ${fmt(a.garbage_potential_processing_per_week_when_stocked)}`,'原生周单位；焚烧出力受库存影响，不能将低库存时的出力直接当作最大装机能力'],
 ['片区供给告警',fmt(problems.filter(b=>/(?:^|, )(?:Electricity|Water|WaterNotConnected|Sewage|SewageNotConnected)(?:,|$)/.test(b.problems)).length),'同时核验具体设施Active、故障位置和真实产能；总容量及一张连通图不能替代片区检查'],
 ['小学',`${m.primary_eligible}人符合年龄；${a.primary_students}在校 / ${s.school_primary_capacity}容量`,'兼顾覆盖和容量'],
 ['高中',`${m.secondary_eligible}人符合年龄；${a.secondary_students}在校 / ${s.school_secondary_capacity}容量`,'超过85%容量时准备扩容'],
 ['大学',`${a.university_eligible}人符合年龄；${a.university_students}在校 / ${s.university_capacity}容量`,'已正常解锁建成；继续检查通勤和入学需求'],
 ['健康',`患病${s.sick}；医疗容量${s.healthcare_capacity}；住宅健康原生值${a.residential_native.m_finalHealth}`,'不能只用床位富余宣称健康优秀'],
 ['寿命与年龄',`平均寿命${a.average_lifespan_years}；儿童/少年/青年/成年/老年：${a.age_counts.join('/')}`,'留意老龄化和后续死亡波峰'],
 ['殡葬',`待处理遗体${a.waiting_dead}；墓园${a.buried}/${a.burial_capacity}；火化容量${a.cremation_capacity}`,'容量足仍需检查灵车通行'],
 ['治安',`犯罪率${e.crime_rate}%；监押${a.criminals}/${a.jail_capacity}`,'保持低于10%以推进安全都市条件'],
 ['消防',`私有建筑原生烧毁计数${['residential_native','commercial_native','industrial_native','office_native'].reduce((n,k)=>n+a[k].m_finalBurnedCount,0)}；现存BurnedDown对象${result.buildings.data.items.filter(b=>b.flags.includes('BurnedDown')).length}`,'包括公共设施与电杆的额外核验；零私有计数不能掩盖已烧毁市政设施'],
 ['幸福度',`综合${e.happiness}；住宅原生值${a.residential_native.m_finalHappiness}`,'分行业与整体分别看'],
 ['污染',`饮水污染${s.water_pollution}；地面污染原生指标${s.ground_pollution}`,'工业和燃煤阶段需要后续清洁转型'],
 ['地价',fmt(a.land_value_native),'原生地价值，未核定显示币值换算前不标货币单位'],
 ['产业等级',`工业L1/L2/L3：${a.industrial_native.m_finalLevel1}/${a.industrial_native.m_finalLevel2}/${a.industrial_native.m_finalLevel3}`,'低等级产业与高学历失业并存时，补服务和升级岗位'],
 ['住宅等级',`L1/L2/L3/L4/L5：${[1,2,3,4,5].map(i=>a.residential_native['m_finalLevel'+i]).join('/')}`,'保留原生等级分布口径'],
 ['进出口',`${a.imports_native} / ${a.exports_native}`,'原生统计单位，不标成吨/周'],
 ['货物滞销/缺资源/缺工建筑',`${problems.filter(b=>b.problems.includes('NoPlaceforGoods')).length} / ${problems.filter(b=>b.problems.includes('NoResources')).length} / ${problems.filter(b=>b.problems.includes('NoWorkers')).length}`,'结合货运站、出入口队列和学历匹配，避免用平均交通流量掩盖物流瓶颈'],
 ['土地与区域',`${owned}块已购土地，${result.get_live_districts.data.items.length}个区域`,'遵守正常购买与解锁'],
 ['问题建筑',fmt(problems.length),problems.length?'按具体问题逐项处理':'本次完整范围查询无问题标志，不代表所有指标为零'],
 ['成就',`${result.get_achievements.data.achieved}/135`,'只认平台achieved标志；初始基线2项另存'],
];
const time=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',dateStyle:'long',timeStyle:'medium'}).format(new Date(result.captured_at_utc));
const table=rows.map(r=>'| '+r.map(x=>String(x).replaceAll('|','\\|')).join(' | ')+' |').join('\n');
const md=`# 澄湾城市体检\n\n读取时间：${time}，Asia/Shanghai。下列目标是运营判断，不是游戏官方评分。城市仍在模拟，分项来自相邻读取时点。\n\n| 系统 | 实查 | 判读与下一步 |\n| --- | --- | --- |\n${table}\n\n## 当前问题建筑\n\n${problems.length?problems.map(b=>`- ${b.building_id} ${b.prefab}：${b.problems}`).join('\n'):'本次范围内无问题标志。'}\n\n## 证据边界\n\n当前已覆盖人口、需求、收支与负债、就业学历、交通公交、水电排污、垃圾、教育、健康、殡葬、治安、消防结果、幸福、污染、地价、建筑等级、贸易、土地和成就。消防即时风险、噪声暴露与分片服务热图还需结合原生信息面板；不能从一个平均值推断所有街区都良好。\n`;
const dir=new URL('../docs/城市运营/',import.meta.url);await mkdir(dir,{recursive:true});await writeFile(new URL('城市体检.md',dir),md);
await writeFile(new URL('../artifacts/verification/city-audit-'+Date.now()+'.json',import.meta.url),JSON.stringify(result,null,2));
console.log(JSON.stringify({time,population:c.population,cash:c.money_display,net:e.cash_delta_display,unemployment:e.unemployment,traffic:a.traffic_flow_percent,problems:problems.length,achievements:result.get_achievements.data.achieved,path:'docs/城市运营/城市体检.md'}));
