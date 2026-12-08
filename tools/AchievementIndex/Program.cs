using System.Reflection.Metadata;
using System.Reflection.Metadata.Ecma335;
using System.Reflection.PortableExecutable;
using System.Text.Json;

// Read metadata/IL only. Never load or execute the game assembly in this process.
var assembly=args.Length>0?args[0]:@"D:\Steam\steamapps\common\Cities_Skylines\Cities_Data\Managed\Assembly-CSharp.dll";
var root=Directory.GetCurrentDirectory();
using var achievements=JsonDocument.Parse(File.ReadAllText(Path.Combine(root,"docs","城市运营","数据","成就状态.json")));
var ids=achievements.RootElement.GetProperty("items").EnumerateArray().Select(x=>x.GetProperty("id").GetString()!).ToHashSet(StringComparer.Ordinal);
using var stream=File.OpenRead(assembly);using var pe=new PEReader(stream);var metadata=pe.GetMetadataReader();
var found=new List<object>();
foreach(var handle in metadata.MethodDefinitions){
 var method=metadata.GetMethodDefinition(handle);if(method.RelativeVirtualAddress==0)continue;
 byte[]? il;try{il=pe.GetMethodBody(method.RelativeVirtualAddress).GetILBytes();}catch(BadImageFormatException){continue;}if(il==null)continue;
 var matches=new HashSet<string>();
 for(var i=0;i+4<il.Length;i++)if(il[i]==0x72){var token=BitConverter.ToInt32(il,i+1);if((uint)token>>24!=0x70)continue;try{var text=metadata.GetUserString(MetadataTokens.UserStringHandle(token&0xffffff));if(ids.Contains(text))matches.Add(text);}catch(BadImageFormatException){}catch(ArgumentOutOfRangeException){}}
 if(matches.Count==0)continue;
 var type=metadata.GetTypeDefinition(method.GetDeclaringType());var ns=metadata.GetString(type.Namespace);var name=metadata.GetString(type.Name);
 foreach(var id in matches)found.Add(new{id,type=ns.Length==0?name:ns+"."+name,method=metadata.GetString(method.Name)});
}
var output=JsonSerializer.Serialize(found,new JsonSerializerOptions{WriteIndented=true});
Directory.CreateDirectory(Path.Combine(root,"artifacts","verification"));File.WriteAllText(Path.Combine(root,"artifacts","verification","achievement-native-method-index.json"),output);
Console.WriteLine(output);
