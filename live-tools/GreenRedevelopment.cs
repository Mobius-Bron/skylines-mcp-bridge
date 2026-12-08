using System;
using System.Collections;
using System.Collections.Generic;
using System.Reflection;
using ColossalFramework;
using UnityEngine;

namespace AutoCities
{
    internal static class GreenRedevelopment
    {
        sealed class Plan
        {
            public string Session,From,To; public float X0,X1,Z0,Z1;
            public DateTime Expires; public bool Used; public List<int[]> Cells;
            public List<ushort> Buildings; public string Signature; public object Report;
        }
        static readonly Dictionary<string,Plan> Plans=new Dictionary<string,Plan>();
        static bool Inside(Vector3 p,Plan q){return p.x>=q.X0&&p.x<=q.X1&&p.z>=q.Z0&&p.z<=q.Z1;}
        static bool Footprint(Vector3 p,Building b)
        {
            int w,l;BuildingInfo info;b.GetInfoWidthLength(out info,out w,out l);var d=p-b.m_position;
            return Mathf.Abs(Vector3.Dot(d,b.CalculatePosition(Vector3.right)-b.m_position))<w*4f+.1f&&Mathf.Abs(Vector3.Dot(d,b.CalculatePosition(Vector3.forward)-b.m_position))<l*4f+.1f;
        }
        static void Scan(Plan q)
        {
            var zm=Singleton<ZoneManager>.instance;var bm=Singleton<BuildingManager>.instance;
            q.Cells=new List<int[]>();q.Buildings=new List<ushort>();var points=new List<Vector3>();
            var from=(ItemClass.Zone)Enum.Parse(typeof(ItemClass.Zone),q.From);
            for(int id=1;id<zm.m_blocks.m_buffer.Length;id++){
                var b=zm.m_blocks.m_buffer[id];if((b.m_flags&3)!=1)continue;
                var x=new Vector3(Mathf.Cos(b.m_angle)*8,0,Mathf.Sin(b.m_angle)*8);var z=new Vector3(x.z,0,-x.x);
                for(int row=0;row<b.RowCount;row++)for(int col=0;col<4;col++){
                    if((b.m_valid&(1UL<<((row<<3)|col)))==0||b.GetZone(col,row)!=from)continue;
                    var p=b.m_position+(col-3.5f)*x+(row-3.5f)*z;if(!Inside(p,q))continue;
                    if(Singleton<GameAreaManager>.instance.PointOutOfArea(p))throw new Exception("OUTSIDE_OWNED_LAND");
                    q.Cells.Add(new[]{id,col,row});points.Add(p);
                }
            }
            if(q.Cells.Count==0||q.Cells.Count>256)throw new Exception("REQUIRE_1_TO_256_SOURCE_CELLS");
            int homes=0,workers=0;var report=new List<object>();var signature=new System.Text.StringBuilder();
            foreach(var c in q.Cells)signature.Append(c[0]).Append(':').Append(c[1]).Append(':').Append(c[2]).Append(';');
            for(int id=1;id<bm.m_buildings.m_buffer.Length;id++){
                var b=bm.m_buildings.m_buffer[id];if((b.m_flags&Building.Flags.Created)==0||b.Info==null)continue;
                bool hit=false;foreach(var p in points)if(Footprint(p,b)){hit=true;break;}if(!hit)continue;
                var svc=b.Info.m_class.m_service;
                bool allowed=q.From=="ResidentialLow"?svc==ItemClass.Service.Residential&&(b.m_flags&Building.Flags.HighDensity)==0:
                    q.From=="CommercialLow"?svc==ItemClass.Service.Commercial&&(b.m_flags&Building.Flags.HighDensity)==0:
                    svc==ItemClass.Service.Industrial&&b.Info.m_class.m_subService==ItemClass.SubService.IndustrialGeneric;
                if(!allowed||(b.m_flags&Building.Flags.Untouchable)!=0)throw new Exception("NON_SOURCE_OR_PROTECTED_BUILDING_IN_SELECTED_CELLS_"+id);
                int width,length;BuildingInfo info;b.GetInfoWidthLength(out info,out width,out length);
                var xa=b.CalculatePosition(Vector3.right)-b.m_position;var za=b.CalculatePosition(Vector3.forward)-b.m_position;
                foreach(int sx in new[]{-1,1})foreach(int sz in new[]{-1,1})if(!Inside(b.m_position+xa*(sx*(width*4f-.2f))+za*(sz*(length*4f-.2f)),q))throw new Exception("PARTIAL_BUILDING_FOOTPRINT_"+id);
                if(b.Info.m_buildingAI.CheckBulldozing((ushort)id,ref bm.m_buildings.m_buffer[id])!=ToolBase.ToolErrors.None)throw new Exception("NATIVE_BULLDOZE_REJECTED");
                int home=0,work=0,guard=0;uint unit=b.m_citizenUnits;var cm=Singleton<CitizenManager>.instance;
                while(unit!=0&&guard++<524288){var u=cm.m_units.m_buffer[unit];for(int j=0;j<5;j++)if(u.GetCitizen(j)!=0){if((u.m_flags&CitizenUnit.Flags.Home)!=0)home++;if((u.m_flags&CitizenUnit.Flags.Work)!=0)work++;}unit=u.m_nextUnit;}
                homes+=home;workers+=work;q.Buildings.Add((ushort)id);
                signature.Append(id).Append(':').Append(b.Info.name).Append(':').Append(b.m_position.ToString("F3")).Append(':').Append(b.m_angle).Append(':').Append(home).Append(':').Append(work).Append(';');
                report.Add(Json.Object("building_id",id,"prefab",b.Info.name,"x",b.m_position.x,"z",b.m_position.z,"home_assigned_citizen_records",home,"work_assigned_citizen_records",work));
            }
            if(q.Buildings.Count>8||homes>200||workers>400)throw new Exception("PILOT_LIMIT_8_BUILDINGS_200_RESIDENTS_400_WORKERS");
            q.Signature=signature.ToString();q.Report=Json.Object("source_zone",q.From,"target_zone",q.To,"source_cells",q.Cells.Count,"affected_buildings",report,"home_assigned_citizen_records",homes,"work_assigned_citizen_records",workers);
        }
        internal static object Execute(string tool,Dictionary<string,object>a)
        {
            if(tool=="preview_live_green_redevelopment"){
                string from=Router.Text(a,"source_zone"),to=Router.Text(a,"target_zone");
                if(!((from=="ResidentialLow"&&to=="ResidentialHigh")||(from=="CommercialLow"&&to=="CommercialHigh")||(from=="Industrial"&&(to=="Office"||to=="CommercialHigh"))))throw new Exception("GREEN_REDEVELOPMENT_PAIR_REQUIRED");
                if(!Singleton<UnlockManager>.instance.Unlocked((ItemClass.Zone)Enum.Parse(typeof(ItemClass.Zone),to)))throw new Exception("TARGET_ZONE_LOCKED");
                var q=new Plan{Session=Runtime.Session,From=from,To=to,X0=(float)Router.Number(a,"min_x",-8600,8600),X1=(float)Router.Number(a,"max_x",-8600,8600),Z0=(float)Router.Number(a,"min_z",-8600,8600),Z1=(float)Router.Number(a,"max_z",-8600,8600),Expires=DateTime.UtcNow.AddSeconds(90)};
                if(q.X1<=q.X0||q.Z1<=q.Z0||q.X1-q.X0>128||q.Z1-q.Z0>128)throw new Exception("MAXIMUM_128M_SIDE");Scan(q);
                var expired=new List<string>();foreach(var p in Plans)if(p.Value.Expires<DateTime.UtcNow||p.Value.Used)expired.Add(p.Key);foreach(var k in expired)Plans.Remove(k);if(Plans.Count>=32)throw new Exception("QUOTE_LIMIT");
                string key=Guid.NewGuid().ToString("N");Plans[key]=q;return Json.Object("quote_id",key,"expires_seconds",90,"plan",q.Report,"note","Normal bulldozing displaces listed private occupants, then native rezoning. Buildings grow naturally; no population, funds, job or achievement edits.");
            }
            Plan plan;if(!Plans.TryGetValue(Router.Text(a,"quote_id"),out plan)||plan.Used||plan.Session!=Runtime.Session||plan.Expires<DateTime.UtcNow)throw new Exception("QUOTE_EXPIRED_OR_USED");
            if(!Router.Flag(a,"allow_occupied"))throw new Exception("OCCUPANTS_ACK_REQUIRED");
            string expected=plan.Signature;Scan(plan);if(plan.Signature!=expected)throw new Exception("PLAN_CHANGED_REQUOTE");
            var native=ToolsModifierControl.toolController.GetComponent<BulldozeTool>();var method=typeof(BulldozeTool).GetMethod("DeleteBuilding",BindingFlags.NonPublic|BindingFlags.Instance);if(native==null||method==null)throw new Exception("NATIVE_BULLDOZER_CHANGED");
            plan.Used=true;long before=Singleton<EconomyManager>.instance.LastCashAmount;
            foreach(ushort id in plan.Buildings){var iterator=(IEnumerator)method.Invoke(native,new object[]{id});try{while(iterator.MoveNext()) {}}finally{var d=iterator as IDisposable;if(d!=null)d.Dispose();}if((Singleton<BuildingManager>.instance.m_buildings.m_buffer[id].m_flags&Building.Flags.Created)!=0)throw new Exception("OUTCOME_UNKNOWN_INSPECT_SITE");}
            var zm=Singleton<ZoneManager>.instance;var changed=new HashSet<ushort>();int count=0;var target=(ItemClass.Zone)Enum.Parse(typeof(ItemClass.Zone),plan.To);
            foreach(var c in plan.Cells){ushort id=(ushort)c[0];var b=zm.m_blocks.m_buffer[id];if(b.SetZone(c[1],c[2],ItemClass.Zone.Unzoned)&&b.SetZone(c[1],c[2],target)){zm.m_blocks.m_buffer[id]=b;changed.Add(id);count++;}}
            foreach(ushort id in changed)zm.m_blocks.m_buffer[id].RefreshZoning(id);
            return Json.Object("removed_buildings",plan.Buildings,"changed_cells",count,"target_zone",plan.To,"normal_bulldozer_money_delta_raw",(Singleton<EconomyManager>.instance.LastCashAmount-before).ToString(),"quoted_occupants",plan.Report,"note","No forced private growth; verify natural rebuilding and household/employment recovery.");
        }
    }
}
