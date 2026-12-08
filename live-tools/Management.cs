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
        static object P(Vector3 p) { return Json.Object("x", p.x, "y", p.y, "z", p.z); }
        static float N(Dictionary<string, object> a, string key) { return (float)Router.Number(a,key,-8600,8600); }
        static void Finish(IEnumerator iterator) { try { while(iterator.MoveNext()) {} } finally { var d=iterator as IDisposable; if(d!=null)d.Dispose(); } }
        static void Feature(UnlockManager.Feature feature) { if(!Singleton<UnlockManager>.instance.Unlocked(feature))throw new Exception("FEATURE_LOCKED_"+feature); }
        internal static object Execute(string tool, Dictionary<string, object> a)
        {
            switch(tool)
            {
                case "get_live_city_metrics":
                {
                    var d=Singleton<DistrictManager>.instance.m_districts.m_buffer[0];
                    return Json.Object("primary_eligible",d.m_elementaryEligibleData.m_finalCount,"secondary_eligible",d.m_highschoolEligibleData.m_finalCount,
                        "primary_capacity",d.GetEducation1Capacity(),"secondary_capacity",d.GetEducation2Capacity(),"university_capacity",d.GetEducation3Capacity(),
                        "education_counts",new object[]{d.m_educated0Data.m_finalCount,d.m_educated1Data.m_finalCount,d.m_educated2Data.m_finalCount,d.m_educated3Data.m_finalCount});
                }
                case "get_live_roads":
                {
                    float minX=N(a,"min_x"),maxX=N(a,"max_x"),minZ=N(a,"min_z"),maxZ=N(a,"max_z");
                    if(minX>=maxX||minZ>=maxZ)throw new Exception("INVALID_BOUNDS");
                    int limit=(int)Router.Number(a,"limit",1,1000),total=0;var list=new List<object>();var buffer=Singleton<NetManager>.instance.m_segments.m_buffer;
                    for(int i=1;i<buffer.Length;i++)
                    {
                        var s=buffer[i];if((s.m_flags&NetSegment.Flags.Created)==0||s.Info==null||s.Info.m_class.m_service!=ItemClass.Service.Road)continue;
                        var p=s.m_middlePosition;if(p.x<minX||p.x>maxX||p.z<minZ||p.z>maxZ)continue;total++;
                        if(list.Count<limit)list.Add(Json.Object("segment_id",i,"prefab",s.Info.name,"position",P(p),"traffic_density",s.m_trafficDensity,"flags",s.m_flags.ToString(),"road_name",Singleton<NetManager>.instance.GetSegmentName((ushort)i),"name_seed",s.m_nameSeed));
                    }
                    return Json.Object("items",list,"total",total,"truncated",total>list.Count,"traffic_density_unit","native byte, not a percent");
                }
                case "get_live_districts": return Districts();
                case "create_live_district": return CreateDistrict(a);
                case "get_live_policies":
                {
                    var list=new List<object>();var dm=Singleton<DistrictManager>.instance;
                    foreach(DistrictPolicies.Policies p in Enum.GetValues(typeof(DistrictPolicies.Policies)))
                    {
                        int value=(int)p;if(value<32||value>=128)continue;
                        list.Add(Json.Object("name",p.ToString(),"available",dm.IsPolicyLoaded(p),"unlocked",ToolsModifierControl.IsUnlocked(p)));
                    }
                    return Json.Object("items",list);
                }
                case "set_live_policy":
                {
                    Feature(UnlockManager.Feature.Policies);byte id=(byte)Router.Number(a,"district_id",1,127);
                    var dm=Singleton<DistrictManager>.instance;if((dm.m_districts.m_buffer[id].m_flags&District.Flags.Created)==0)throw new Exception("DISTRICT_NOT_FOUND");
                    string name=Router.Text(a,"policy");if(!Enum.IsDefined(typeof(DistrictPolicies.Policies),name))throw new Exception("UNKNOWN_POLICY");
                    var policy=(DistrictPolicies.Policies)Enum.Parse(typeof(DistrictPolicies.Policies),name);
                    if((int)policy<32||(int)policy>=128||!dm.IsPolicyLoaded(policy)||!ToolsModifierControl.IsUnlocked(policy))throw new Exception("POLICY_LOCKED_OR_UNAVAILABLE");
                    bool enabled=Router.Flag(a,"enabled");if(dm.IsDistrictPolicySet(policy,id)!=enabled){if(enabled)dm.SetDistrictPolicy(policy,id);else dm.UnsetDistrictPolicy(policy,id);}
                    return Json.Object("district_id",id,"policy",name,"enabled",dm.IsDistrictPolicySet(policy,id));
                }
                case "get_live_tiles": return Tiles();
                case "purchase_live_tile":
                {
                    Feature(UnlockManager.Feature.GameAreas);int x=(int)Router.Number(a,"x",0,4),z=(int)Router.Number(a,"z",0,4),index=z*5+x;
                    var gm=Singleton<GameAreaManager>.instance;var em=Singleton<EconomyManager>.instance;
                    if(!gm.CanUnlock(x,z))throw new Exception("TILE_NOT_NORMALLY_PURCHASABLE");
                    int price=gm.CalculateTilePrice(index);if(price>Router.Number(a,"max_cost_raw",0,int.MaxValue))throw new Exception("PRICE_OVER_CAP");
                    if(em.PeekResource(EconomyManager.Resource.LandPrice,price)!=price)throw new Exception("INSUFFICIENT_FUNDS");
                    var native=ToolsModifierControl.toolController.GetComponent<GameAreaTool>();if(native==null)throw new Exception("NATIVE_AREA_TOOL_MISSING");
                    long before=em.LastCashAmount;Finish(native.UnlockArea(index));
                    if(gm.GetArea(x,z)==0)throw new Exception("OUTCOME_UNKNOWN_TILE_PURCHASE_INSPECT_OWNERSHIP_AND_MONEY");
                    return Json.Object("x",x,"z",z,"owned",true,"cost_raw",price,"actual_money_delta_raw",(before-em.LastCashAmount).ToString());
                }
                case "get_live_loans": return Loans();
                case "take_live_loan":
                {
                    int index=(int)Router.Number(a,"index",0,2);LoanUnlocked(index);var em=Singleton<EconomyManager>.instance;
                    EconomyManager.Loan old;if(em.GetLoan(index,out old))throw new Exception("LOAN_ALREADY_ACTIVE");
                    EconomyManager.LoanInfo[] offers;if(!em.GetLoanInfo(index,out offers)||offers.Length==0)throw new Exception("LOAN_UNAVAILABLE");
                    var offer=offers[0];int amount=checked(offer.m_amount*100);if(amount>Router.Number(a,"max_amount_raw",0,int.MaxValue))throw new Exception("LOAN_AMOUNT_OVER_CAP");
                    long before=em.LastCashAmount;Finish(em.TakeNewLoan(index,amount,offer.m_interest*100,offer.m_length));
                    if(!em.GetLoan(index,out old))throw new Exception("NATIVE_LOAN_NOT_TAKEN");
                    return Json.Object("index",index,"amount_raw",old.m_amountTaken,"amount_left_raw",old.m_amountLeft,"actual_money_increase_raw",(em.LastCashAmount-before).ToString());
                }
                case "get_live_transport":return Transport();
                case "create_live_bus_line":return CreateBus(a);
                case "add_live_bus_stop":return AddStop(a);
                case "finish_live_bus_line":
                {
                    ushort id=(ushort)Router.Number(a,"line_id",1,255);RequireBusLine(id);var tm=Singleton<TransportManager>.instance;
                    if(tm.m_lines.m_buffer[id].Complete)return Line(id);
                    if(tm.m_lines.m_buffer[id].CountStops(id)<2)throw new Exception("NEED_TWO_STOPS");
                    Vector3 position=Singleton<NetManager>.instance.m_nodes.m_buffer[tm.m_lines.m_buffer[id].m_stops].m_position;
                    if(!tm.m_lines.m_buffer[id].CanAddStop(id,-1,position)||!tm.m_lines.m_buffer[id].AddStop(id,-1,position,true))throw new Exception("NATIVE_LINE_CLOSURE_FAILED");
                    return Line(id);
                }
                default:return AdvancedExecute(tool,a);
            }
        }
        static object Districts()
        {
            var dm=Singleton<DistrictManager>.instance;var list=new List<object>();
            for(int i=1;i<128;i++){var d=dm.m_districts.m_buffer[i];if((d.m_flags&District.Flags.Created)==0)continue;
                list.Add(Json.Object("id",i,"name",dm.GetDistrictName(i),"population",d.m_populationData.m_finalCount,"area_alpha",d.m_totalAlpha,"services",d.m_servicePolicies.ToString(),"planning",d.m_cityPlanningPolicies.ToString()));}
            return Json.Object("items",list);
        }
        static object CreateDistrict(Dictionary<string,object>a)
        {
            Feature(UnlockManager.Feature.Districts);string name=Router.Text(a,"name");if(name.Length>80)throw new Exception("NAME_TOO_LONG");
            float minX=N(a,"min_x"),maxX=N(a,"max_x"),minZ=N(a,"min_z"),maxZ=N(a,"max_z");
            if(minX>=maxX||minZ>=maxZ||maxX-minX>2000||maxZ-minZ>2000)throw new Exception("INVALID_DISTRICT_BOUNDS");
            var dm=Singleton<DistrictManager>.instance;var cells=new List<int>();
            int x0=Mathf.Clamp(Mathf.FloorToInt(minX/19.2f+256),0,511),x1=Mathf.Clamp(Mathf.FloorToInt(maxX/19.2f+256),0,511);
            int z0=Mathf.Clamp(Mathf.FloorToInt(minZ/19.2f+256),0,511),z1=Mathf.Clamp(Mathf.FloorToInt(maxZ/19.2f+256),0,511);
            for(int z=z0;z<=z1;z++)for(int x=x0;x<=x1;x++)
            {
                var p=new Vector3((x-256+.5f)*19.2f,0,(z-256+.5f)*19.2f);if(p.x<minX||p.x>maxX||p.z<minZ||p.z>maxZ)continue;
                if(Singleton<GameAreaManager>.instance.PointOutOfArea(p,13.6f))throw new Exception("DISTRICT_OUTSIDE_OWNED_LAND");
                var cell=dm.m_districtGrid[z*512+x];if(cell.m_district1!=0&&cell.m_alpha1>0)throw new Exception("DISTRICT_OVERLAP");cells.Add(z*512+x);
            }
            if(cells.Count==0||cells.Count>6400)throw new Exception("DISTRICT_CELL_LIMIT");
            byte id;if(!dm.CreateDistrict(out id))throw new Exception("NATIVE_DISTRICT_LIMIT");
            try{foreach(int index in cells)dm.ModifyCell(index%512,index/512,new DistrictManager.Cell{m_district1=id,m_alpha1=255});dm.AreaModified(x0,z0,x1,z1,false);dm.NamesModified();Finish(dm.SetDistrictName(id,name));}
            catch(Exception ex){throw new Exception("OUTCOME_UNKNOWN_DISTRICT_"+id+"_"+ex.GetType().Name);}
            return Json.Object("district_id",id,"name",dm.GetDistrictName(id),"painted_cells",cells.Count);
        }
        static object Tiles()
        {
            var gm=Singleton<GameAreaManager>.instance;var list=new List<object>();
            for(int z=0;z<5;z++)for(int x=0;x<5;x++){bool owned=gm.GetArea(x,z)>0;list.Add(Json.Object("x",x,"z",z,"owned",owned,"can_purchase",!owned&&gm.CanUnlock(x,z),"price_raw",owned?0:gm.CalculateTilePrice(z*5+x)));}
            return Json.Object("items",list);
        }
        static void LoanUnlocked(int index){Feature(index==0?UnlockManager.Feature.Loans:index==1?UnlockManager.Feature.SecondLoan:UnlockManager.Feature.ThirdLoan);}
        static object Loans()
        {
            var em=Singleton<EconomyManager>.instance;var list=new List<object>();for(int i=0;i<3;i++)
            {
                EconomyManager.Loan loan;bool active=em.GetLoan(i,out loan);EconomyManager.LoanInfo[] offers;bool offered=em.GetLoanInfo(i,out offers)&&offers.Length>0;
                bool unlocked=Singleton<UnlockManager>.instance.Unlocked(i==0?UnlockManager.Feature.Loans:i==1?UnlockManager.Feature.SecondLoan:UnlockManager.Feature.ThirdLoan);
                list.Add(Json.Object("index",i,"active",active,"unlocked",unlocked,"amount_left_raw",loan.m_amountLeft,"offer_display",offered?offers[0].m_amount:0,"interest_percent",offered?offers[0].m_interest:0,"weeks",offered?offers[0].m_length:0));
            }return Json.Object("items",list);
        }
        static TransportInfo BusInfo()
        {
            for(uint i=0;i<PrefabCollection<TransportInfo>.LoadedCount();i++){var info=PrefabCollection<TransportInfo>.GetLoaded(i);if(info!=null&&info.m_transportType==TransportInfo.TransportType.Bus)return info;}
            throw new Exception("BUS_TRANSPORT_INFO_MISSING");
        }
        static void RequireBusLine(ushort id){var line=Singleton<TransportManager>.instance.m_lines.m_buffer[id];if((line.m_flags&TransportLine.Flags.Created)==0||line.Info==null||line.Info.m_transportType!=TransportInfo.TransportType.Bus)throw new Exception("BUS_LINE_NOT_FOUND");}
        static Vector3 SnapStop(TransportInfo info,Dictionary<string,object>a,ushort first,out bool fixedPlatform)
        {
            ushort segment=(ushort)Router.Number(a,"segment_id",1,65535);var s=Singleton<NetManager>.instance.m_segments.m_buffer[segment];
            if((s.m_flags&NetSegment.Flags.Created)==0||s.Info==null||s.Info.m_class.m_service!=ItemClass.Service.Road)throw new Exception("ROAD_SEGMENT_NOT_FOUND");
            Vector3 hit=new Vector3(N(a,"x"),0,N(a,"z"));hit.y=Singleton<TerrainManager>.instance.SampleRawHeightSmooth(hit);
            if(Singleton<GameAreaManager>.instance.PointOutOfArea(hit))throw new Exception("STOP_OUTSIDE_PURCHASED_LAND");
            var tool=ToolsModifierControl.toolController.GetComponent<TransportTool>();
            var method=typeof(TransportTool).GetMethod("GetStopPosition",BindingFlags.NonPublic|BindingFlags.Instance);
            if(tool==null||method==null)throw new Exception("NATIVE_STOP_TOOL_CHANGED");
            object[] values={info,segment,(ushort)0,first,hit,false};bool ok=(bool)method.Invoke(tool,values);
            var snapped=(Vector3)values[4];fixedPlatform=(bool)values[5];if(!ok||Vector3.SqrMagnitude(snapped-hit)>10000)throw new Exception("NO_NEARBY_NATIVE_BUS_STOP");return snapped;
        }
        static object CreateBus(Dictionary<string,object>a)
        {
            var info=BusInfo();if(!Singleton<UnlockManager>.instance.Unlocked(info.m_UnlockMilestone))throw new Exception("BUS_LOCKED");
            bool depot=false;var buildings=Singleton<BuildingManager>.instance.m_buildings.m_buffer;
            for(int i=1;i<buildings.Length;i++)if((buildings[i].m_flags&(Building.Flags.Created|Building.Flags.Active))==(Building.Flags.Created|Building.Flags.Active)&&buildings[i].Info!=null&&buildings[i].Info.name=="Bus Depot")depot=true;
            if(!depot)throw new Exception("ACTIVE_BUS_DEPOT_REQUIRED");
            bool fixedPlatform;Vector3 p=SnapStop(info,a,0,out fixedPlatform);var tm=Singleton<TransportManager>.instance;ushort id;
            if(!tm.CreateLine(out id,ref Singleton<SimulationManager>.instance.m_randomizer,info,true))throw new Exception("TRANSPORT_LINE_LIMIT");
            if(!tm.m_lines.m_buffer[id].AddStop(id,-1,p,fixedPlatform)){tm.ReleaseLine(id);throw new Exception("NATIVE_FIRST_STOP_FAILED");}
            Finish(tm.SetLineName(id,Router.Text(a,"name")));return Line(id);
        }
        static object AddStop(Dictionary<string,object>a)
        {
            ushort id=(ushort)Router.Number(a,"line_id",1,255);RequireBusLine(id);var tm=Singleton<TransportManager>.instance;
            if(tm.m_lines.m_buffer[id].Complete)throw new Exception("LINE_ALREADY_COMPLETE");
            if(tm.m_lines.m_buffer[id].CountStops(id)>=40)throw new Exception("STOP_LIMIT");
            bool fixedPlatform;Vector3 p=SnapStop(tm.m_lines.m_buffer[id].Info,a,tm.m_lines.m_buffer[id].m_stops,out fixedPlatform);
            if(!tm.m_lines.m_buffer[id].CanAddStop(id,-1,p)||!tm.m_lines.m_buffer[id].AddStop(id,-1,p,fixedPlatform))throw new Exception("NATIVE_ADD_STOP_FAILED");return Line(id);
        }
        static object Line(ushort id)
        {
            var tm=Singleton<TransportManager>.instance;var line=tm.m_lines.m_buffer[id];var stops=new List<object>();int count=line.CountStops(id);
            for(int i=0;i<count;i++){ushort node=line.GetStop(i);var n=Singleton<NetManager>.instance.m_nodes.m_buffer[node];stops.Add(Json.Object("node",node,"position",P(n.m_position),"flags",n.m_flags.ToString()));}
            return Json.Object("line_id",id,"name",tm.GetLineName(id),"transport_info",line.Info==null?null:line.Info.name,"flags",line.m_flags.ToString(),"complete",line.Complete,"stop_count",count,"stops",stops,"vehicles",line.CountVehicles(id),"length",line.m_totalLength,"budget",line.m_budget,
                "resident_passengers_native_average",line.m_passengers.m_residentPassengers.m_averageCount,"tourist_passengers_native_average",line.m_passengers.m_touristPassengers.m_averageCount);
        }
        static object Transport()
        {
            var tm=Singleton<TransportManager>.instance;var list=new List<object>();for(ushort i=1;i<256;i++)if((tm.m_lines.m_buffer[i].m_flags&TransportLine.Flags.Created)!=0)list.Add(Line(i));return Json.Object("items",list);
        }
    }
}

