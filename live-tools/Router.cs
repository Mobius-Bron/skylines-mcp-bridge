using System;
using System.Collections.Generic;
using System.Reflection;
using ColossalFramework;
using UnityEngine;

namespace AutoCities
{
    internal static class Router
    {
        internal static readonly string[] TransitEditingTools={"get_live_line_paths","insert_live_metro_stop","remove_live_metro_stop","rename_live_line","preview_live_line_removal","remove_live_line"};
        static object ProviderFields(BuildingAI ai){var result=new Dictionary<string,object>();foreach(var field in ai.GetType().GetFields(BindingFlags.Public|BindingFlags.Instance)){var t=field.FieldType;if(!t.IsPrimitive&&!t.IsEnum)continue;var value=field.GetValue(ai);if(value is float&&(float.IsNaN((float)value)||float.IsInfinity((float)value)))continue;if(value is double&&(double.IsNaN((double)value)||double.IsInfinity((double)value)))continue;result[field.Name]=t.IsEnum?value.ToString():value;}return result;}
        internal static readonly string[] Tools = { "preview_live_metro_platforms", "move_live_metro_stop_to_platform", "get_live_line_routes", "get_live_road_priority", "set_live_road_priority", "preview_live_green_redevelopment", "apply_live_green_redevelopment", "get_live_transit_loads", "get_live_pedestrian_connections", "get_live_pedestrian_activity", "rezone_live_vacant_cells", "get_live_capabilities", "get_live_operation", "get_live_prefab", "preview_live_building", "preview_live_network", "apply_live_construction", "get_live_city_metrics", "get_live_roads", "get_live_districts", "create_live_district", "get_live_policies", "set_live_policy", "get_live_tiles", "purchase_live_tile", "get_live_loans", "take_live_loan", "get_live_transport", "create_live_bus_line", "add_live_bus_stop", "finish_live_bus_line", "get_live_city_audit", "get_live_net_prefab", "preview_live_road_upgrade", "get_live_removal_quote", "remove_live_network", "move_live_bus_stop", "set_live_line_budget", "preview_live_building_removal", "remove_live_building", "create_live_metro_line", "add_live_metro_stop", "finish_live_metro_line", "get_live_progression_conditions", "move_live_metro_stop", "get_live_facility_status", "get_live_milestone_state", "set_live_milestone_guard", "show_live_milestone_panel", "dismiss_live_milestone", "get_live_building_diagnostics", "set_live_landfill_emptying", "set_live_facility_enabled", "set_live_cemetery_emptying", "get_live_line_paths", "insert_live_metro_stop", "remove_live_metro_stop", "rename_live_line", "preview_live_line_removal", "remove_live_line" };
        internal static bool IsWrite(string name)
        {
            if(PrimaryWrites.IsTool(name))return true;
            if(name=="preview_live_metro_platforms"||name=="move_live_metro_stop_to_platform")return true;
            if(Array.IndexOf(TransitEditingTools,name)>=0)return name!="get_live_line_paths";
            if(name=="rezone_live_vacant_cells"||name=="preview_live_green_redevelopment"||name=="apply_live_green_redevelopment"||name=="set_live_road_priority")return true;
            if (Array.IndexOf(Tools, name) < 0) throw new Exception("UNKNOWN_TOOL");
            if (name == "set_live_milestone_guard" || name == "show_live_milestone_panel" || name == "dismiss_live_milestone") return true;
            if(name == "set_live_landfill_emptying" || name == "set_live_cemetery_emptying" || name == "set_live_facility_enabled") return true;
            if (name == "get_live_removal_quote") return true; // Journal the one-use quote ID.
            if(name=="move_live_metro_stop"||name=="remove_live_building"||name=="create_live_metro_line"||name=="add_live_metro_stop"||name=="finish_live_metro_line")return true;
            return name.StartsWith("preview_") || name == "apply_live_construction" || name == "create_live_district" || name == "set_live_policy" || name == "purchase_live_tile" || name == "take_live_loan" || name == "create_live_bus_line" || name == "add_live_bus_stop" || name == "finish_live_bus_line" || name == "remove_live_network" || name == "move_live_bus_stop" || name == "set_live_line_budget";
        }
        internal static bool OnSimulationThread(string name) { return PrimaryWrites.IsTool(name) ? PrimaryWrites.SimulationThread(name) : name != "get_live_operation" && name != "get_live_capabilities" && name != "get_live_milestone_state" && name != "set_live_milestone_guard" && name != "show_live_milestone_panel" && name != "dismiss_live_milestone"; }
        internal static string Text(Dictionary<string, object> args, string key)
        {
            object value; if (!args.TryGetValue(key, out value) || !(value is string) || ((string)value).Length == 0 || ((string)value).Length > 300) throw new Exception("INVALID_" + key);
            return (string)value;
        }
        internal static double Number(Dictionary<string, object> args, string key, double min, double max)
        {
            object value; if (!args.TryGetValue(key, out value) || !(value is double)) throw new Exception("INVALID_" + key);
            double number = (double)value; if (number < min || number > max || double.IsNaN(number) || double.IsInfinity(number)) throw new Exception("INVALID_" + key);
            return number;
        }
        internal static bool Flag(Dictionary<string, object> args, string key)
        { object value; if (!args.TryGetValue(key, out value) || !(value is bool)) throw new Exception("INVALID_" + key); return (bool)value; }
        internal static object Execute(string tool, Dictionary<string, object> args)
        {
            if(PrimaryWrites.IsTool(tool))return PrimaryWrites.Execute(tool,args);
            if(Array.IndexOf(TransitEditingTools,tool)>=0)return Management.TransitEditingExecute(tool,args);
            if(tool=="rezone_live_vacant_cells")return VacantRezoning.Execute(args);
            if(tool=="preview_live_green_redevelopment"||tool=="apply_live_green_redevelopment")return GreenRedevelopment.Execute(tool,args);
            if(tool=="get_live_transit_loads")return TransitLoads.Execute();
            if(tool=="preview_live_metro_platforms"||tool=="move_live_metro_stop_to_platform")return MetroPlatforms.Execute(tool,args);
            if(tool=="get_live_line_routes")return LineRoutes.Execute(args);
            if(tool=="get_live_road_priority"||tool=="set_live_road_priority")return RoadPriority.Execute(tool,args);
            if(tool=="get_live_pedestrian_activity")return PedestrianActivity.Execute(args);
            if(tool=="get_live_pedestrian_connections")return PedestrianConnections.Execute(args);
            if (tool == "get_live_capabilities") return Json.Object("tools", Tools, "city_loaded", Runtime.CityLoaded, "process_id", System.Diagnostics.Process.GetCurrentProcess().Id, "primary_untouched", true, "journal",Bridge.JournalStatus(),"primary_preserved_requests",PrimaryWrites.PreservedCount(),"forwarded_primary_writes",PrimaryWrites.Tools);
            if (tool == "get_live_operation") return Bridge.Operation(Text(args, "operation_id"));
            if(tool == "get_live_building_diagnostics" || tool == "set_live_landfill_emptying" || tool == "set_live_cemetery_emptying" || tool == "set_live_facility_enabled") return FacilityDiagnostics.Execute(tool,args);
            if(tool == "get_live_milestone_state" || tool == "set_live_milestone_guard" || tool == "show_live_milestone_panel" || tool == "dismiss_live_milestone") return MilestoneGuardian.Execute(tool,args);
            if (tool == "preview_live_building") return Construction.Execute("preview_building", args);
            if (tool == "preview_live_network") return Construction.Execute("preview_network", args);
            if (tool == "preview_live_road_upgrade") return Construction.Execute("preview_upgrade", args);
            if (tool == "apply_live_construction") return Construction.Execute("apply_construction", args);
            if (tool == "get_live_prefab")
            {
                string name = Text(args, "name"); var info = PrefabCollection<BuildingInfo>.FindLoaded(name);
                if (info == null || info.name != name) throw new Exception("EXACT_BUILDING_PREFAB_NOT_FOUND");
                return Json.Object("name", info.name, "width", info.m_cellWidth, "length", info.m_cellLength, "placement", info.m_placementMode.ToString(),
                    "ai", info.m_buildingAI.GetType().Name, "unlocked", Singleton<UnlockManager>.instance.Unlocked(info.m_UnlockMilestone),
                    "milestone", info.m_UnlockMilestone == null ? null : info.m_UnlockMilestone.name, "max_height_offset", info.m_maxHeightOffset,
                    "owned_content_available",Construction.ContentOwned(info),"required_expansion",info.m_requiredExpansion.ToString(),"required_modder_pack1",info.m_requiredModderPack1.ToString(),"required_modder_pack2",info.m_requiredModderPack2.ToString(),
                    "subbuilding_count",info.m_subBuildings==null?0:info.m_subBuildings.Length,"works_as_network",info.m_buildingAI.WorksAsNet(),"construction_cost_raw",info.m_buildingAI.GetConstructionCost(),"provider_fields_native_units",ProviderFields(info.m_buildingAI));
            }
            return Management.Execute(tool, args);
        }
    }
}






