using System;
using System.Collections;
using System.Collections.Generic;
using System.Reflection;
namespace AutoCities
{
    internal static class PrimaryWrites
    {
        internal static readonly string[] Tools={"new_city","load_city","return_to_menu","set_simulation","set_camera","save_city","set_achievement_compatibility","capture_view","paint_zones","preview_network","preview_building","apply_construction","set_tax_rate","set_service_budget","rename_road","dismiss_milestone","set_info_view"};
        static readonly BindingFlags Flags=BindingFlags.Static|BindingFlags.Public|BindingFlags.NonPublic;
        static Assembly Primary(){foreach(var a in AppDomain.CurrentDomain.GetAssemblies())if(a.GetName().Name=="AutoCitiesBridge")return a;throw new Exception("PRIMARY_BRIDGE_NOT_FOUND");}
        internal static bool IsTool(string name){return Array.IndexOf(Tools,name)>=0;}
        internal static bool SimulationThread(string name){var router=Primary().GetType("AutoCities.Router",true);return(bool)router.GetMethod("OnSimulationThread",Flags).Invoke(null,new object[]{name});}
        internal static int PreservedCount(){var bridge=Primary().GetType("AutoCities.Bridge",true);var gate=bridge.GetField("Gate",Flags).GetValue(null);lock(gate)return((IDictionary)bridge.GetField("Requests",Flags).GetValue(null)).Count;}
        internal static object Execute(string name,Dictionary<string,object>a)
        {
            if(!IsTool(name))throw new Exception("PRIMARY_ACTION_NOT_ALLOWED");
            var assembly=Primary();var bridge=assembly.GetType("AutoCities.Bridge",true);var gate=bridge.GetField("Gate",Flags).GetValue(null);
            string key=Router.Text(a,"session_id")+":"+Router.Text(a,"request_id");
            // Preserve the old journal in place. Replays of old requests must never
            // become new game actions merely because their endpoint migrated.
            lock(gate){
                var requests=(IDictionary)bridge.GetField("Requests",Flags).GetValue(null);
                if(requests.Contains(key)){
                    var previous=requests[key];var type=previous.GetType();string fingerprint=(string)type.GetField("Fingerprint").GetValue(previous);
                    string expected=name+Json.Stringify(a);if(fingerprint!=expected)throw new Exception("REQUEST_ID_CONFLICT");
                    string state=(string)type.GetField("State").GetValue(previous);
                    if(state=="completed")return type.GetField("Result").GetValue(previous);
                    throw new Exception("PRIMARY_PREVIOUS_OPERATION_"+state.ToUpperInvariant()+"_INSPECT_ORIGINAL_JOURNAL");
                }
            }
            try{return assembly.GetType("AutoCities.Router",true).GetMethod("Execute",Flags).Invoke(null,new object[]{name,a});}
            catch(TargetInvocationException e){throw e.InnerException??e;}
        }
    }
}

