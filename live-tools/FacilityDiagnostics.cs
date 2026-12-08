using System;
using System.Collections.Generic;
using System.Reflection;
using ColossalFramework;

namespace AutoCities
{
    internal static class FacilityDiagnostics
    {
        internal static object Execute(string tool,Dictionary<string,object>a)
        {
            ushort id=(ushort)Router.Number(a,"building_id",1,65535);var bm=Singleton<BuildingManager>.instance;var b=bm.m_buildings.m_buffer[id];
            if((b.m_flags&Building.Flags.Created)==0||b.Info==null)throw new Exception("BUILDING_NOT_FOUND");
            if(tool=="set_live_facility_enabled"){
                if(!(b.Info.m_buildingAI is PlayerBuildingAI)||b.Info.m_buildingAI.WorksAsNet())throw new Exception("ONLY_NORMAL_PUBLIC_FACILITY_TOGGLE_SUPPORTED");
                bool enabled=Router.Flag(a,"enabled");b.Info.m_buildingAI.SetProductionRate(id,ref bm.m_buildings.m_buffer[id],(byte)(enabled?100:0));
                return Json.Object("building_id",id,"enabled_requested",enabled,"production_rate",bm.m_buildings.m_buffer[id].m_productionRate,"flags",bm.m_buildings.m_buffer[id].m_flags.ToString());
            }
            if(tool=="set_live_landfill_emptying"){
                if(b.Info.name!="Landfill Site"||!(b.Info.m_buildingAI is LandfillSiteAI))throw new Exception("ONLY_NORMAL_LANDFILL_EMPTYING_SUPPORTED");
                bool emptying=Router.Flag(a,"emptying");if(emptying){int processors=0;foreach(var other in bm.m_buildings.m_buffer)if((other.m_flags&(Building.Flags.Created|Building.Flags.Active))==(Building.Flags.Created|Building.Flags.Active)&&other.Info!=null&&other.Info.name=="Combustion Plant"&&!other.m_problems.IsNotNone)processors++;if(processors==0)throw new Exception("ACTIVE_WASTE_PROCESSING_REQUIRED");}
                b.Info.m_buildingAI.SetEmptying(id,ref bm.m_buildings.m_buffer[id],emptying);
                return Json.Object("building_id",id,"requested_emptying",emptying,"flags",bm.m_buildings.m_buffer[id].m_flags.ToString(),"status",b.Info.m_buildingAI.GetLocalizedStats(id,ref bm.m_buildings.m_buffer[id]),"note","Native emptying mode; garbage transfer and processing remain simulated, no storage or counters changed directly.");
            }
            if(tool=="set_live_cemetery_emptying"){
                var ai=b.Info.m_buildingAI as CemeteryAI;
                if(b.Info.name!="Cemetery"||ai==null||ai.m_graveCount<=0)throw new Exception("NORMAL_CEMETERY_REQUIRED");
                if((b.m_flags&Building.Flags.Untouchable)!=0||Singleton<GameAreaManager>.instance.PointOutOfArea(b.m_position))throw new Exception("OWNED_EDITABLE_CEMETERY_REQUIRED");
                if((b.m_flags&Building.Flags.Active)==0||b.m_productionRate==0)throw new Exception("ACTIVE_CEMETERY_REQUIRED");
                bool emptying=Router.Flag(a,"emptying");int processors=0,reserve=0;
                if(emptying){for(int i=1;i<bm.m_buildings.m_buffer.Length;i++){
                    var other=bm.m_buildings.m_buffer[i];if(i==id||(other.m_flags&(Building.Flags.Created|Building.Flags.Active))!=(Building.Flags.Created|Building.Flags.Active)||other.Info==null)continue;
                    var ca=other.Info.m_buildingAI as CemeteryAI;if(ca==null)continue;
                    if(ca.m_graveCount==0&&ca.m_burialRate>0&&!other.m_problems.IsNotNone)processors++;
                    if(ca.m_graveCount>0&&(other.m_flags&Building.Flags.Downgrading)==0)reserve+=Math.Max(0,ca.m_graveCount-other.m_customBuffer1-ca.m_corpseCapacity);
                }if(processors==0)throw new Exception("ACTIVE_CREMATION_REQUIRED");if(reserve<500)throw new Exception("ALTERNATIVE_BURIAL_RESERVE_REQUIRED");}
                int before=b.m_customBuffer1;ai.SetEmptying(id,ref bm.m_buildings.m_buffer[id],emptying);
                if(bm.m_buildings.m_buffer[id].m_customBuffer1!=before)throw new Exception("UNEXPECTED_IMMEDIATE_CORPSE_BUFFER_CHANGE");
                return Json.Object("building_id",id,"requested_emptying",emptying,"stored_bodies_buffer",before,"active_cremation_facilities",processors,"conservative_other_grave_spaces",reserve,"flags",bm.m_buildings.m_buffer[id].m_flags.ToString(),"status",ai.GetLocalizedStats(id,ref bm.m_buildings.m_buffer[id]),"note","Native CemeteryAI.SetEmptying; actual hearses transfer bodies to cremation. No corpse or achievement counters changed.");
            }
            if(tool!="get_live_building_diagnostics")throw new Exception("UNKNOWN_FACILITY_TOOL");
            var local=new Dictionary<string,object>();Singleton<ImmaterialResourceManager>.instance.CheckLocalResources(b.m_position,out var values,out var index);
            foreach(ImmaterialResourceManager.Resource resource in Enum.GetValues(typeof(ImmaterialResourceManager.Resource))){int n=(int)resource;if(resource!=ImmaterialResourceManager.Resource.None&&n>=0&&index+n<values.Length)local[resource.ToString()]=values[index+n];}
            object score=null;if(b.Info.m_buildingAI is OfficeBuildingAI){var method=typeof(OfficeBuildingAI).GetMethod("CalculateServiceValue",BindingFlags.NonPublic|BindingFlags.Instance);if(method!=null)score=method.Invoke(b.Info.m_buildingAI,new object[]{id,b});}
            return Json.Object("building_id",id,"prefab",b.Info.name,"service",b.Info.m_class.m_service.ToString(),"level_raw",b.m_level,"level_up_packed",b.m_levelUpProgress,"education_progress_nibble",b.m_levelUpProgress&15,"service_progress_nibble",b.m_levelUpProgress>>4,"native_office_service_score",score,"office_score_threshold_level2",45,"office_score_threshold_level3",90,"local_resources",local,
                "required_expansion",b.Info.m_requiredExpansion.ToString(),"required_modder_pack1",b.Info.m_requiredModderPack1.ToString(),"required_modder_pack2",b.Info.m_requiredModderPack2.ToString(),"status",b.Info.m_buildingAI.GetLocalizedStatus(id,ref bm.m_buildings.m_buffer[id]));
        }
    }
}
