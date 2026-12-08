using System;
using System.Collections.Generic;
using System.Reflection;
using ColossalFramework;
using UnityEngine;

namespace AutoCities
{
    internal static partial class Management
    {
        sealed class Removal { public string Session,Prefab; public ushort Segment,Start,End; public int Refund; public DateTime Expires; public bool Used; }
        static readonly Dictionary<string,Removal> Removals=new Dictionary<string,Removal>();
        static object Finals(object source)
        {
            var result=new Dictionary<string,object>();
            foreach(var field in source.GetType().GetFields(BindingFlags.Public|BindingFlags.Instance))
                if(field.Name.StartsWith("m_final",StringComparison.Ordinal)&&(field.FieldType.IsPrimitive||field.FieldType.IsEnum))result[field.Name]=field.FieldType.IsEnum?field.GetValue(source).ToString():field.GetValue(source);
            return result;
        }
        static object AdvancedExecute(string tool,Dictionary<string,object>a)
        {
            if(tool=="get_live_city_audit")
            {
                var d=Singleton<DistrictManager>.instance.m_districts.m_buffer[0];
                int maximumWasteProcessing=0;foreach(var b in Singleton<BuildingManager>.instance.m_buildings.m_buffer){if((b.m_flags&(Building.Flags.Created|Building.Flags.Active|Building.Flags.Evacuating))!=(Building.Flags.Created|Building.Flags.Active)||b.Info==null)continue;var wa=b.Info.m_buildingAI as LandfillSiteAI;if(wa==null||wa.m_garbageConsumption<=0||wa.m_materialProduction!=0)continue;int rate=PlayerBuildingAI.GetProductionRate(b.m_productionRate,Singleton<EconomyManager>.instance.GetBudget(b.Info.m_class));maximumWasteProcessing+=((rate*wa.m_garbageConsumption+99)/100)*16;}
                return Json.Object("traffic_flow_percent",Singleton<VehicleManager>.instance.m_lastTrafficFlow,
                    "garbage_generation_per_week",d.GetGarbageAccumulation(),"garbage_effective_processing_per_week",d.GetIncinerationCapacity(),"garbage_potential_processing_per_week_when_stocked",maximumWasteProcessing,
                    "happiness_percent",d.m_finalHappiness,"crime_percent",d.m_finalCrimeRate,"unemployment_percent",d.GetUnemployment(),
                    "workers",d.GetWorkerCount(),"workplaces",d.GetWorkplaceCount(),"land_value_native",d.GetLandValue(),"average_lifespan_years",d.GetAverageLifespan(),
                    "buried",d.GetDeadAmount(),"burial_capacity",d.GetDeadCapacity(),"cremation_capacity",d.GetCremateCapacity(),"waiting_dead",d.GetDeadCount(),
                    "criminals",d.GetCriminalAmount(),"jail_capacity",d.GetCriminalCapacity(),"imports_native",d.GetImportAmount(),"exports_native",d.GetExportAmount(),
                    "primary_students",d.m_student1Data.m_finalCount,"secondary_students",d.m_student2Data.m_finalCount,"university_students",d.m_student3Data.m_finalCount,
                    "university_eligible",d.m_universityEligibleData.m_finalCount,"population_native",Finals(d.m_populationData),"ground_native",Finals(d.m_groundData),"production_native",Finals(d.m_productionData),
                    "player_native",Finals(d.m_playerData),"effective_residential_demand",Singleton<ZoneManager>.instance.m_residentialDemand,"effective_commercial_demand",Singleton<ZoneManager>.instance.m_commercialDemand,"effective_workplace_demand",Singleton<ZoneManager>.instance.m_workplaceDemand,"residential_native",Finals(d.m_residentialData),"commercial_native",Finals(d.m_commercialData),"industrial_native",Finals(d.m_industrialData),"office_native",Finals(d.m_officeData),
                    "education_employment_native",new object[]{Finals(d.m_educated0Data),Finals(d.m_educated1Data),Finals(d.m_educated2Data),Finals(d.m_educated3Data)},
                    "age_counts",new object[]{d.m_childData.m_finalCount,d.m_teenData.m_finalCount,d.m_youngData.m_finalCount,d.m_adultData.m_finalCount,d.m_seniorData.m_finalCount},
                    "native_units_note","Fields suffixed native retain native units; counts and sums must not be interpreted as percentages without their denominators.");
            }
            if(tool=="get_live_net_prefab")
            {
                var info=PrefabCollection<NetInfo>.FindLoaded(Router.Text(a,"name"));if(info==null)throw new Exception("NETWORK_PREFAB_NOT_FOUND");
                int lanes=0;foreach(var lane in info.m_lanes)if((lane.m_laneType&(NetInfo.LaneType.Vehicle|NetInfo.LaneType.TransportVehicle))!=0&&(lane.m_vehicleType&VehicleInfo.VehicleType.Car)!=0)lanes++;
                int minElevation,maxElevation;info.m_netAI.GetElevationLimits(out minElevation,out maxElevation);
                return Json.Object("name",info.name,"half_width",info.m_halfWidth,"vehicle_lanes",lanes,"service",info.m_class.m_service.ToString(),"unlocked",Singleton<UnlockManager>.instance.Unlocked(info.m_UnlockMilestone),"milestone",info.m_UnlockMilestone==null?null:info.m_UnlockMilestone.name,
                    "build_height",info.m_buildHeight,"build_underground",info.m_netAI.BuildUnderground(),"min_elevation_steps",minElevation,"max_elevation_steps",maxElevation);
            }
            if(tool=="set_live_line_budget")
            {
                ushort id=(ushort)Router.Number(a,"line_id",1,255);RequireEditableLine(id);var tm=Singleton<TransportManager>.instance;
                tm.m_lines.m_buffer[id].m_budget=(ushort)Router.Number(a,"budget",50,150);tm.UpdateLine(id);return Line(id);
            }
            if(tool=="move_live_bus_stop")
            {
                ushort id=(ushort)Router.Number(a,"line_id",1,255);RequireBusLine(id);var tm=Singleton<TransportManager>.instance;int index=(int)Router.Number(a,"index",0,39);
                if(index>=tm.m_lines.m_buffer[id].CountStops(id))throw new Exception("STOP_INDEX_OUT_OF_RANGE");
                bool fixedPlatform;var p=SnapStop(tm.m_lines.m_buffer[id].Info,a,tm.m_lines.m_buffer[id].m_stops,out fixedPlatform);
                if(!tm.m_lines.m_buffer[id].MoveStop(id,index,p,fixedPlatform))throw new Exception("NATIVE_MOVE_STOP_FAILED");return Line(id);
            }
            if(tool=="get_live_removal_quote")
            {
                ushort id=(ushort)Router.Number(a,"segment_id",1,65535);var nm=Singleton<NetManager>.instance;var s=nm.m_segments.m_buffer[id];
                if((s.m_flags&NetSegment.Flags.Created)==0||s.Info==null||(s.m_flags&NetSegment.Flags.Untouchable)!=0)throw new Exception("NETWORK_MISSING_OR_PROTECTED");
                var p=nm.m_nodes.m_buffer[s.m_startNode].m_position;var q=nm.m_nodes.m_buffer[s.m_endNode].m_position;
                if(Singleton<GameAreaManager>.instance.PointOutOfArea(p)||Singleton<GameAreaManager>.instance.PointOutOfArea(q))throw new Exception("NETWORK_OUTSIDE_OWNED_LAND");
                var native=ToolsModifierControl.toolController.GetComponent<BulldozeTool>();var method=typeof(BulldozeTool).GetMethod("GetSegmentRefundAmount",BindingFlags.NonPublic|BindingFlags.Instance);
                if(native==null||method==null)throw new Exception("NATIVE_BULLDOZER_CHANGED");int refund=(int)method.Invoke(native,new object[]{id});
                var expired=new List<string>();foreach(var pair in Removals)if(pair.Value.Expires<DateTime.UtcNow||pair.Value.Session!=Runtime.Session)expired.Add(pair.Key);foreach(var key in expired)Removals.Remove(key);
                if(Removals.Count>=64)throw new Exception("REMOVAL_QUOTE_LIMIT");
                string quote=Guid.NewGuid().ToString("N");Removals[quote]=new Removal{Session=Runtime.Session,Segment=id,Start=s.m_startNode,End=s.m_endNode,Prefab=s.Info.name,Refund=refund,Expires=DateTime.UtcNow.AddSeconds(90)};
                return Json.Object("quote_id",quote,"segment_id",id,"prefab",s.Info.name,"refund_raw",refund,"original",(s.m_flags&NetSegment.Flags.Original)!=0,"expires_in_seconds",90);
            }
            if(tool=="remove_live_network")
            {
                Feature(UnlockManager.Feature.Bulldozer);Removal r;if(!Removals.TryGetValue(Router.Text(a,"quote_id"),out r)||r.Used||r.Expires<DateTime.UtcNow||r.Session!=Runtime.Session)throw new Exception("REMOVAL_QUOTE_EXPIRED_OR_USED");
                var nm=Singleton<NetManager>.instance;var s=nm.m_segments.m_buffer[r.Segment];
                if((s.m_flags&NetSegment.Flags.Created)==0||s.Info==null||s.Info.name!=r.Prefab||s.m_startNode!=r.Start||s.m_endNode!=r.End)throw new Exception("REMOVAL_TARGET_CHANGED");
                if(r.Prefab.StartsWith("Highway",StringComparison.Ordinal)&&!Router.Flag(a,"allow_highway_removal"))throw new Exception("HIGHWAY_REMOVAL_ACK_REQUIRED");
                var native=ToolsModifierControl.toolController.GetComponent<BulldozeTool>();if(native==null)throw new Exception("NATIVE_BULLDOZER_MISSING");
                long before=Singleton<EconomyManager>.instance.LastCashAmount;r.Used=true;Finish(native.DeleteSegment(r.Segment,0));
                if((nm.m_segments.m_buffer[r.Segment].m_flags&NetSegment.Flags.Created)!=0)throw new Exception("OUTCOME_UNKNOWN_NETWORK_REMOVAL_INSPECT_TOPOLOGY");
                return Json.Object("removed_segment",r.Segment,"prefab",r.Prefab,"expected_refund_raw",r.Refund,"actual_money_increase_raw",(Singleton<EconomyManager>.instance.LastCashAmount-before).ToString());
            }
            return TransitRenewalExecute(tool,a);
        }
    }
}
