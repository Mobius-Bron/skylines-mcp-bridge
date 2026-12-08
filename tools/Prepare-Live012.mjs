import{readFile,writeFile}from'node:fs/promises';
let s=await readFile('live-tools/Host.cs','utf8');for(const[a,b]of[
 ['plugin.name == "AutoCitiesLiveTools010")','plugin.name == "AutoCitiesLiveTools010" || plugin.name == "AutoCitiesLiveTools011")'],
 ['new GameObject("AutoCitiesLiveTools011")','new GameObject("AutoCitiesLiveTools012")'],
 ['"0.11.0-live"','"0.12.0-live"']
]){if(!s.includes(a))throw new Error('Expected previous source');s=s.replace(a,b);}await writeFile('live-tools/Host.cs',s);console.log('Vacant footprint guard uses native Building.CalculatePosition axes; no rezoning had been performed with 011.');
