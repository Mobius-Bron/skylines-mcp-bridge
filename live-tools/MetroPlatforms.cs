using System;
using System.Collections.Generic;
using System.Reflection;
using ColossalFramework;
using ColossalFramework.Math;
using UnityEngine;
namespace AutoCities
{
    internal static class MetroPlatforms
    {
        static object P(Vector3 p){return Json.Object("x",p.x,"y",p.y,"z",p.z);}
        static Vector3 Stop(ushort station,TransportInfo info,int side,out bool fixedPlatform)
        {
            var bm=Singleton<BuildingManager>.instance;var b=bm.m_buildings.m_buffer[station];
            if((b.m_flags&(Building.Flags.Created|Building.Flags.Active))!=(Building.Flags.Created|Building.Flags.Active)||b.Info==null||b.Info.m_class.m_subService!=ItemClass.SubService.PublicTransportMetro)throw new Exception("ACTIVE_REAL_METRO_STATION_REQUIRED");
            var nm=Singleton<NetManager>.instance;ushort node=b.m_netNode;Vector3 centre=Vector3.zero;int count=0,guard=0;
            while(node!=0&&guard++<256){var n=nm.m_nodes.m_buffer[node];if(n.Info!=null&&n.Info.name=="Metro Station Track"){centre+=n.m_position;count++;}node=n.m_nextBuildingNode;}
            if(count<2)throw new Exception("ACTUAL_STATION_TRACK_ENDPOINTS_REQUIRED");centre/=count;
            Vector3 axis=b.CalculatePosition(Vector3.forward)-b.m_position,hit=centre+axis*(side*4f);
            var native=ToolsModifierControl.toolController.GetComponent<TransportTool>();var method=typeof(TransportTool).GetMethod("GetStopPosition",BindingFlags.NonPublic|BindingFlags.Instance);
            if(native==null||method==null)throw new Exception("NATIVE_TRANSPORT_TOOL_CHANGED");object[] values={info,(ushort)0,station,(ushort)0,hit,false};
            if(!(bool)method.Invoke(native,values))throw new Exception("NATIVE_PLATFORM_SNAP_REJECTED");fixedPlatform=(bool)values[5];var p=(Vector3)values[4];if(Vector3.Distance(p,centre)>16)throw new Exception("NATIVE_PLATFORM_OUTSIDE_REAL_STATION");return p;
        }
        static TransportInfo Info(){for(uint i=0;i<PrefabCollection<TransportInfo>.LoadedCount();i++){var p=PrefabCollection<TransportInfo>.GetLoaded(i);if(p!=null&&p.m_transportType==TransportInfo.TransportType.Metro)return p;}throw new Exception("METRO_INFO_MISSING");}
        internal static object Execute(string tool,Dictionary<string,object>a)
        {
            ushort station=(ushort)Router.Number(a,"station_id",1,65535);
            if(tool=="preview_live_metro_platforms"){bool fixed1,fixed2;var info=Info();var p=Stop(station,info,1,out fixed1);var n=Stop(station,info,-1,out fixed2);return Json.Object("station_id",station,"positive",P(p),"negative",P(n),"distinct",Vector3.SqrMagnitude(p-n)>1,"mechanism","Native TransportTool.GetStopPosition with clicks4m on opposite sides of actual station-track midpoint. No flags, paths or coordinates are forced.");}
            ushort id=(ushort)Router.Number(a,"line_id",1,255);int index=(int)Router.Number(a,"index",0,39);var tm=Singleton<TransportManager>.instance;var line=tm.m_lines.m_buffer[id];
            if((line.m_flags&TransportLine.Flags.Created)==0||line.Info==null||line.Info.m_transportType!=TransportInfo.TransportType.Metro||!line.Complete||index>=line.CountStops(id))throw new Exception("COMPLETE_REAL_METRO_LINE_AND_INDEX_REQUIRED");
            int side=Router.Text(a,"side")=="positive"?1:Router.Text(a,"side")=="negative"?-1:0;if(side==0)throw new Exception("PLATFORM_SIDE_REQUIRED");
            bool fixedPlatform,otherFixed;var position=Stop(station,line.Info,side,out fixedPlatform);var other=Stop(station,line.Info,-side,out otherFixed);
            if(Vector3.SqrMagnitude(position-other)<1f)throw new Exception("NATIVE_BUILDING_PREVIEW_DOES_NOT_EXPOSE_DISTINCT_PLATFORMS");
            ushort oldStop=line.GetStop(index);var old=Singleton<NetManager>.instance.m_nodes.m_buffer[oldStop].m_position;
            if(VectorUtils.XZ(old-position).sqrMagnitude>1024f)throw new Exception("ONLY_SAME_STATION_PLATFORM_CHANGE_ALLOWED");
            if(!tm.m_lines.m_buffer[id].MoveStop(id,index,position,fixedPlatform))throw new Exception("NATIVE_MOVE_STOP_REJECTED");
            return Json.Object("line_id",id,"index",index,"station_id",station,"side",side>0?"positive":"negative","previous",P(old),"native_snapped_position",P(position),"note","Native MoveStop invalidates paths normally. Recheck actual paths, length, trains and riders; no direct path/stop-node edits.");
        }
    }
}

