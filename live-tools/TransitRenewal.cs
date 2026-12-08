using System;
using System.Collections;
using System.Collections.Generic;
using System.Reflection;
using ColossalFramework;
using UnityEngine;

namespace AutoCities
{
    internal static partial class Management
    {
        sealed class BuildingRemoval { public string Session,Prefab,Service; public ushort Id; public Vector3 Position; public int Refund; public bool Used; public DateTime Expires; }
        static readonly Dictionary<string,BuildingRemoval> BuildingRemovals=new Dictionary<string,BuildingRemoval>();
        static object TransitRenewalExecute(string tool,Dictionary<string,object>a)
        {
            if(tool=="move_live_metro_stop")
            {
                ushort id=(ushort)Router.Number(a,"line_id",1,255);RequireMetroLine(id);var tm=Singleton<TransportManager>.instance;int index=(int)Router.Number(a,"index",0,39);
                if(index>=tm.m_lines.m_buffer[id].CountStops(id))throw new Exception("STOP_INDEX_OUT_OF_RANGE");
                bool fixedPlatform;var p=MetroStop(tm.m_lines.m_buffer[id].Info,a,0,out fixedPlatform);
                if(!tm.m_lines.m_buffer[id].MoveStop(id,index,p,fixedPlatform))throw new Exception("NATIVE_METRO_MOVE_STOP_FAILED");return Line(id);
            }
            if(tool=="get_live_facility_status")
            {
                ushort id=(ushort)Router.Number(a,"building_id",1,65535);var bm=Singleton<BuildingManager>.instance;var b=bm.m_buildings.m_buffer[id];
                if((b.m_flags&Building.Flags.Created)==0||b.Info==null)throw new Exception("BUILDING_NOT_FOUND");
                int ownCount,guestCount;var own=VehicleList(b.m_ownVehicles,false,out ownCount);var guest=VehicleList(b.m_guestVehicles,true,out guestCount);
                object power=null;var plant=b.Info.m_buildingAI as PowerPlantAI;if(plant!=null){int min,max;plant.GetElectricityProduction(out min,out max);power=Json.Object("nominal_min_mw_budget100",min*.016f,"nominal_max_mw_budget100",max*.016f,"current_mw",plant.GetElectricityRate(id,ref bm.m_buildings.m_buffer[id])*.016f);}
                object waste=null,deathcare=null;var wa=b.Info.m_buildingAI as LandfillSiteAI;if(wa!=null){int budget=Singleton<EconomyManager>.instance.GetBudget(b.Info.m_class),rate=PlayerBuildingAI.GetProductionRate(b.m_productionRate,budget);bool active=(b.m_flags&(Building.Flags.Active|Building.Flags.Evacuating))==Building.Flags.Active;waste=Json.Object("stored_units",wa.GetGarbageAmount(id,ref bm.m_buildings.m_buffer[id]),"storage_capacity_units",wa.m_garbageCapacity,"effective_processing_per_week",Math.Max(0,-wa.GetGarbageRate(id,ref bm.m_buildings.m_buffer[id])*16),"potential_processing_per_week_when_stocked",active?((rate*wa.m_garbageConsumption+99)/100)*16:0,"emptying",(b.m_flags&Building.Flags.Downgrading)!=0,"electricity_current_mw",wa.GetElectricityRate(id,ref bm.m_buildings.m_buffer[id])*.016f);}
                var ca=b.Info.m_buildingAI as CemeteryAI;if(ca!=null)deathcare=Json.Object("stored_bodies_buffer",b.m_customBuffer1,"grave_capacity",ca.m_graveCount,"temporary_corpse_capacity",ca.m_corpseCapacity,"emptying",(b.m_flags&Building.Flags.Downgrading)!=0,"processed_native_reporting_window",b.m_finalExport);
                return Json.Object("building_id",id,"prefab",b.Info.name,"flags",b.m_flags.ToString(),"problems",b.m_problems.ToString(),"production_rate",b.m_productionRate,"garbage_buffer",b.m_garbageBuffer,"status",b.Info.m_buildingAI.GetLocalizedStats(id,ref bm.m_buildings.m_buffer[id]),"own_vehicles",own,"own_vehicle_count",ownCount,"own_vehicles_truncated",ownCount>own.Count,"guest_vehicles",guest,"guest_vehicle_count",guestCount,"guest_vehicles_truncated",guestCount>guest.Count,"power",power,"waste",waste,"deathcare",deathcare);
            }
            if(tool=="preview_live_building_removal")
            {
                Feature(UnlockManager.Feature.Bulldozer);ushort id=(ushort)Router.Number(a,"building_id",1,65535);var bm=Singleton<BuildingManager>.instance;var b=bm.m_buildings.m_buffer[id];
                if((b.m_flags&Building.Flags.Created)==0||b.Info==null||(b.m_flags&Building.Flags.Untouchable)!=0)throw new Exception("BUILDING_MISSING_OR_PROTECTED");
                if(Singleton<GameAreaManager>.instance.PointOutOfArea(b.m_position))throw new Exception("BUILDING_OUTSIDE_OWNED_LAND");
                if(b.Info.m_buildingAI.CheckBulldozing(id,ref bm.m_buildings.m_buffer[id])!=ToolBase.ToolErrors.None)throw new Exception("NATIVE_BULLDOZE_REJECTED");
                var native=ToolsModifierControl.toolController.GetComponent<BulldozeTool>();var method=typeof(BulldozeTool).GetMethod("GetBuildingRefundAmount",BindingFlags.NonPublic|BindingFlags.Instance);
                if(native==null||method==null)throw new Exception("NATIVE_BULLDOZER_CHANGED");int refund=(int)method.Invoke(native,new object[]{id});
                var expired=new List<string>();foreach(var pair in BuildingRemovals)if(pair.Value.Expires<DateTime.UtcNow||pair.Value.Session!=Runtime.Session)expired.Add(pair.Key);foreach(var key in expired)BuildingRemovals.Remove(key);if(BuildingRemovals.Count>=64)throw new Exception("BUILDING_QUOTE_LIMIT");
                string quote=Guid.NewGuid().ToString("N");BuildingRemovals[quote]=new BuildingRemoval{Session=Runtime.Session,Id=id,Prefab=b.Info.name,Service=b.Info.m_class.m_service.ToString(),Position=b.m_position,Refund=refund,Expires=DateTime.UtcNow.AddSeconds(90)};
                return Json.Object("quote_id",quote,"building_id",id,"prefab",b.Info.name,"service",b.Info.m_class.m_service.ToString(),"position",P(b.m_position),"flags",b.m_flags.ToString(),"refund_raw",refund,"expires_in_seconds",90);
            }
            if(tool=="remove_live_building")
            {
                BuildingRemoval r;if(!BuildingRemovals.TryGetValue(Router.Text(a,"quote_id"),out r)||r.Used||r.Expires<DateTime.UtcNow||r.Session!=Runtime.Session)throw new Exception("BUILDING_QUOTE_EXPIRED_OR_USED");
                var bm=Singleton<BuildingManager>.instance;var b=bm.m_buildings.m_buffer[r.Id];
                if((b.m_flags&Building.Flags.Created)==0||b.Info==null||b.Info.name!=r.Prefab||Vector3.SqrMagnitude(b.m_position-r.Position)>.25f)throw new Exception("BUILDING_TARGET_CHANGED");
                bool privateBuilding=b.Info.m_class.m_service==ItemClass.Service.Residential||b.Info.m_class.m_service==ItemClass.Service.Commercial||b.Info.m_class.m_service==ItemClass.Service.Industrial||b.Info.m_class.m_service==ItemClass.Service.Office;
                if(privateBuilding&&!Router.Flag(a,"allow_occupied"))throw new Exception("OCCUPIED_BUILDING_ACK_REQUIRED");
                if(!privateBuilding&&!Router.Flag(a,"allow_service_or_original"))throw new Exception("SERVICE_OR_ORIGINAL_ACK_REQUIRED");
                var native=ToolsModifierControl.toolController.GetComponent<BulldozeTool>();var method=typeof(BulldozeTool).GetMethod("DeleteBuilding",BindingFlags.NonPublic|BindingFlags.Instance);
                if(native==null||method==null)throw new Exception("NATIVE_BULLDOZER_CHANGED");long before=Singleton<EconomyManager>.instance.LastCashAmount;r.Used=true;
                Finish((IEnumerator)method.Invoke(native,new object[]{r.Id}));
                if((bm.m_buildings.m_buffer[r.Id].m_flags&Building.Flags.Created)!=0)throw new Exception("OUTCOME_UNKNOWN_BUILDING_REMOVAL_INSPECT_SITE");
                return Json.Object("removed_building",r.Id,"prefab",r.Prefab,"service",r.Service,"position",P(r.Position),"expected_refund_raw",r.Refund,"actual_money_increase_raw",(Singleton<EconomyManager>.instance.LastCashAmount-before).ToString());
            }
            if(tool=="get_live_progression_conditions")
            {
                string filter=Router.Text(a,"filter");int limit=(int)Router.Number(a,"limit",1,200);var list=new List<object>();int total=0;
                foreach(var pair in Singleton<UnlockManager>.instance.m_allMilestones){var info=pair.Value;if(info==null||info.name.IndexOf(filter,StringComparison.OrdinalIgnoreCase)<0)continue;total++;if(list.Count>=limit)continue;
                    try{var p=info.GetLocalizedProgress();list.Add(Json.Object("name",info.name,"type",info.GetType().Name,"unlocked",Singleton<UnlockManager>.instance.Unlocked(info),"current",p.m_current,"minimum",p.m_min,"target",p.m_max,"passed",p.m_passed,"description",p.m_description));}
                    catch(Exception ex){list.Add(Json.Object("name",info.name,"read_error",ex.GetType().Name));}
                }return Json.Object("items",list,"total",total,"truncated",total>list.Count);
            }
            if(tool=="create_live_metro_line")
            {
                var info=MetroInfo();if(!Singleton<UnlockManager>.instance.Unlocked(info.m_UnlockMilestone))throw new Exception("METRO_LOCKED");bool fixedPlatform;var p=MetroStop(info,a,0,out fixedPlatform);var tm=Singleton<TransportManager>.instance;ushort id;
                if(!tm.CreateLine(out id,ref Singleton<SimulationManager>.instance.m_randomizer,info,true))throw new Exception("TRANSPORT_LINE_LIMIT");
                if(!tm.m_lines.m_buffer[id].AddStop(id,-1,p,fixedPlatform)){tm.ReleaseLine(id);throw new Exception("NATIVE_METRO_FIRST_STOP_FAILED");}
                Finish(tm.SetLineName(id,Router.Text(a,"name")));return Line(id);
            }
            if(tool=="add_live_metro_stop")
            {
                ushort id=(ushort)Router.Number(a,"line_id",1,255);RequireMetroLine(id);var tm=Singleton<TransportManager>.instance;if(tm.m_lines.m_buffer[id].Complete)throw new Exception("LINE_ALREADY_COMPLETE");
                bool fixedPlatform;var p=MetroStop(tm.m_lines.m_buffer[id].Info,a,tm.m_lines.m_buffer[id].m_stops,out fixedPlatform);
                if(!tm.m_lines.m_buffer[id].CanAddStop(id,-1,p)||!tm.m_lines.m_buffer[id].AddStop(id,-1,p,fixedPlatform))throw new Exception("NATIVE_METRO_ADD_STOP_FAILED");return Line(id);
            }
            if(tool=="finish_live_metro_line")
            {
                ushort id=(ushort)Router.Number(a,"line_id",1,255);RequireMetroLine(id);var tm=Singleton<TransportManager>.instance;if(tm.m_lines.m_buffer[id].Complete)return Line(id);
                if(tm.m_lines.m_buffer[id].CountStops(id)<2)throw new Exception("NEED_TWO_STOPS");var p=Singleton<NetManager>.instance.m_nodes.m_buffer[tm.m_lines.m_buffer[id].m_stops].m_position;
                if(!tm.m_lines.m_buffer[id].CanAddStop(id,-1,p)||!tm.m_lines.m_buffer[id].AddStop(id,-1,p,true))throw new Exception("NATIVE_METRO_CLOSE_FAILED");return Line(id);
            }
            throw new Exception("UNKNOWN_TOOL");
        }
        static TransportInfo MetroInfo(){for(uint i=0;i<PrefabCollection<TransportInfo>.LoadedCount();i++){var info=PrefabCollection<TransportInfo>.GetLoaded(i);if(info!=null&&info.m_transportType==TransportInfo.TransportType.Metro)return info;}throw new Exception("METRO_INFO_NOT_LOADED");}
        static List<object> VehicleList(ushort first,bool guest,out int count){var list=new List<object>();var vm=Singleton<VehicleManager>.instance;ushort v=first;count=0;while(v!=0&&count++<16384){var data=vm.m_vehicles.m_buffer[v];if(list.Count<256)list.Add(Json.Object("vehicle_id",v,"prefab",data.Info==null?null:data.Info.name,"ai",data.Info==null?null:data.Info.m_vehicleAI.GetType().Name,"flags",data.m_flags.ToString(),"source_id",data.m_sourceBuilding,"target_building",data.m_targetBuilding,"target_id",data.m_targetBuilding,"transfer_type",data.m_transferType,"path_id",data.m_path,"position",P(data.GetLastFrameData().m_position)));v=guest?data.m_nextGuestVehicle:data.m_nextOwnVehicle;}return list;}
        static void RequireMetroLine(ushort id){var line=Singleton<TransportManager>.instance.m_lines.m_buffer[id];if((line.m_flags&TransportLine.Flags.Created)==0||line.Info==null||line.Info.m_transportType!=TransportInfo.TransportType.Metro)throw new Exception("METRO_LINE_NOT_FOUND");}
        static Vector3 MetroStop(TransportInfo info,Dictionary<string,object>a,ushort first,out bool fixedPlatform)
        {
            ushort id=(ushort)Router.Number(a,"station_id",1,65535);var b=Singleton<BuildingManager>.instance.m_buildings.m_buffer[id];
            if((b.m_flags&(Building.Flags.Created|Building.Flags.Active))!=(Building.Flags.Created|Building.Flags.Active)||b.Info==null||b.Info.m_class.m_subService!=ItemClass.SubService.PublicTransportMetro)throw new Exception("ACTIVE_METRO_STATION_REQUIRED");
            var native=ToolsModifierControl.toolController.GetComponent<TransportTool>();var method=typeof(TransportTool).GetMethod("GetStopPosition",BindingFlags.NonPublic|BindingFlags.Instance);
            if(native==null||method==null)throw new Exception("NATIVE_TRANSPORT_TOOL_CHANGED");object[] values={info,(ushort)0,id,first,b.m_position,false};
            bool ok=(bool)method.Invoke(native,values);fixedPlatform=(bool)values[5];if(!ok)throw new Exception("NATIVE_METRO_PLATFORM_NOT_FOUND");return(Vector3)values[4];
        }
    }
}
