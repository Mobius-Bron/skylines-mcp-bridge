import {queryGame as q} from './bridge-client.mjs';
import {surveyBuildings,surveyNetworks} from './city-survey.mjs';
import {writeFile} from 'node:fs/promises';
const results={};
for(const [n,a] of [['list_prefabs',{kind:'building',filter:'garbage',limit:20}],['get_economy',{}],['get_live_transport',{}],['get_achievements',{}]]) {
 results[n]=(await q(n,a)).data;
 console.log(JSON.stringify({name:n,data:n==='get_economy'?results[n]:n==='get_achievements'?results[n].items.filter(x=>x.achieved):results[n]}));
}
results.buildings=(await surveyBuildings()).data;
results.networks=(await surveyNetworks()).data;
await writeFile('artifacts/verification/transit-recovery-survey.json',JSON.stringify(results,null,2));
console.log(JSON.stringify({facilities:results.buildings.items.filter(x=>/Landfill|Inciner|Metro/.test(x.prefab))}));
