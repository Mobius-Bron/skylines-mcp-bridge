using System;
using System.Collections.Generic;
using ColossalFramework;
using UnityEngine;

namespace AutoCities
{
    internal static partial class Management
    {
        sealed class LineRemoval
        {
            public string Session,Name,ReplacementName;
            public ushort Line,Replacement;
            public ushort[] Stops,ReplacementStops;
            public DateTime Expires;
            public bool Used;
        }
        static readonly Dictionary<string,LineRemoval> LineRemovals=new Dictionary<string,LineRemoval>();
        static void RequireEditableLine(ushort id)
        {
            var l=Singleton<TransportManager>.instance.m_lines.m_buffer[id];
            if((l.m_flags&TransportLine.Flags.Created)==0||(l.m_flags&TransportLine.Flags.Temporary)!=0||l.Info==null||
                (l.Info.m_transportType!=TransportInfo.TransportType.Bus&&l.Info.m_transportType!=TransportInfo.TransportType.Metro))throw new Exception("PLAYER_BUS_OR_METRO_LINE_REQUIRED");
        }
        static ushort[] StopIds(ushort id)
        {
            var l=Singleton<TransportManager>.instance.m_lines.m_buffer[id];int count=l.CountStops(id);
            if(count<2||count>40)throw new Exception("INVALID_OPERATING_STOP_COUNT");
            var result=new ushort[count];for(int i=0;i<count;i++)result[i]=l.GetStop(i);return result;
        }
        static bool SameStops(ushort id,ushort[] expected)
        {
            var actual=StopIds(id);if(actual.Length!=expected.Length)return false;
            for(int i=0;i<actual.Length;i++)if(actual[i]!=expected[i])return false;return true;
        }
        static bool PathsReady(ushort id,out List<object> details)
        {
            var l=Singleton<TransportManager>.instance.m_lines.m_buffer[id];var nm=Singleton<NetManager>.instance;
            details=new List<object>();bool ready=l.Complete;int count=l.CountStops(id);
            if(count<2||count>40)return false;
            for(int i=0;i<count;i++)
            {
                ushort stop=l.GetStop(i),segment=TransportLine.GetNextSegment(stop);bool failed;
                bool nativeReady=l.CheckNextPath(i,out failed);var s=nm.m_segments.m_buffer[segment];
                bool valid=segment!=0&&nativeReady&&!failed&&s.m_path!=0&&(s.m_flags&(NetSegment.Flags.WaitingPath|NetSegment.Flags.PathFailed))==0;
                if(!valid)ready=false;
                details.Add(Json.Object("from_stop",stop,"segment_id",segment,"flags",s.m_flags.ToString(),"path_id",s.m_path,"ready",valid));
            }
            return ready;
        }
        static void RequireReplacement(ushort id,ushort replacement)
        {
            if(id==replacement)throw new Exception("DISTINCT_REPLACEMENT_LINE_REQUIRED");RequireEditableLine(id);RequireEditableLine(replacement);
            var tm=Singleton<TransportManager>.instance;var old=tm.m_lines.m_buffer[id];var next=tm.m_lines.m_buffer[replacement];
            if(!old.Complete||!next.Complete||old.Info.m_transportType!=next.Info.m_transportType)throw new Exception("COMPLETE_SAME_TYPE_REPLACEMENT_REQUIRED");
            List<object> details;if(!PathsReady(replacement,out details)||next.CountVehicles(replacement)==0)throw new Exception("REPLACEMENT_PATHS_AND_REAL_VEHICLES_REQUIRED");
            var nm=Singleton<NetManager>.instance;var targets=StopIds(replacement);
            foreach(ushort stop in StopIds(id))
            {
                var p=nm.m_nodes.m_buffer[stop].m_position;bool covered=false;
                foreach(ushort target in targets)if(Vector3.SqrMagnitude(nm.m_nodes.m_buffer[target].m_position-p)<=1024f){covered=true;break;}
                if(!covered)throw new Exception("REPLACEMENT_DOES_NOT_COVER_OLD_STOP_"+stop);
            }
        }
        internal static object TransitEditingExecute(string tool,Dictionary<string,object>a)
        {
            var tm=Singleton<TransportManager>.instance;
            if(tool=="get_live_line_paths")
            {
                ushort id=(ushort)Router.Number(a,"line_id",1,255);RequireEditableLine(id);List<object> details;bool ready=PathsReady(id,out details);
                return Json.Object("line",Line(id),"all_paths_ready",ready,"paths",details);
            }
            if(tool=="insert_live_metro_stop")
            {
                ushort id=(ushort)Router.Number(a,"line_id",1,255);RequireMetroLine(id);RequireEditableLine(id);
                int count=tm.m_lines.m_buffer[id].CountStops(id),index=(int)Router.Number(a,"index",0,39);
                if(!tm.m_lines.m_buffer[id].Complete||count>=40||index>count)throw new Exception("COMPLETE_LINE_AND_VALID_INSERTION_INDEX_REQUIRED");
                bool fixedPlatform;var p=MetroStop(tm.m_lines.m_buffer[id].Info,a,0,out fixedPlatform);
                if(!tm.m_lines.m_buffer[id].CanAddStop(id,index,p))throw new Exception("NATIVE_METRO_CANNOT_INSERT_STOP");
                if(!tm.m_lines.m_buffer[id].AddStop(id,index,p,fixedPlatform))throw new Exception("OUTCOME_UNKNOWN_NATIVE_METRO_INSERT_INSPECT_LINE");
                return Line(id);
            }
            if(tool=="remove_live_metro_stop")
            {
                ushort id=(ushort)Router.Number(a,"line_id",1,255);RequireMetroLine(id);RequireEditableLine(id);
                int count=tm.m_lines.m_buffer[id].CountStops(id),index=(int)Router.Number(a,"index",0,39);
                if(!tm.m_lines.m_buffer[id].Complete||count<=2||index>=count)throw new Exception("KEEP_AT_LEAST_TWO_STOPS");
                if(!tm.m_lines.m_buffer[id].RemoveStop(id,index))throw new Exception("NATIVE_METRO_REMOVE_STOP_FAILED");return Line(id);
            }
            if(tool=="rename_live_line")
            {
                ushort id=(ushort)Router.Number(a,"line_id",1,255);RequireEditableLine(id);string name=Router.Text(a,"name");if(name.Length>80)throw new Exception("LINE_NAME_TOO_LONG");Finish(tm.SetLineName(id,name));return Line(id);
            }
            if(tool=="preview_live_line_removal")
            {
                ushort id=(ushort)Router.Number(a,"line_id",1,255),replacement=(ushort)Router.Number(a,"replacement_line_id",1,255);RequireReplacement(id,replacement);
                var expired=new List<string>();foreach(var pair in LineRemovals)if(pair.Value.Expires<DateTime.UtcNow||pair.Value.Session!=Runtime.Session)expired.Add(pair.Key);foreach(string key in expired)LineRemovals.Remove(key);
                if(LineRemovals.Count>=32)throw new Exception("LINE_QUOTE_LIMIT");string quote=Guid.NewGuid().ToString("N");
                var r=new LineRemoval{Session=Runtime.Session,Line=id,Replacement=replacement,Name=tm.GetLineName(id),ReplacementName=tm.GetLineName(replacement),Stops=StopIds(id),ReplacementStops=StopIds(replacement),Expires=DateTime.UtcNow.AddSeconds(90)};LineRemovals[quote]=r;
                return Json.Object("quote_id",quote,"line_id",id,"name",r.Name,"replacement_line_id",replacement,"replacement_name",r.ReplacementName,"vehicles",tm.m_lines.m_buffer[id].CountVehicles(id),"covered_stop_count",r.Stops.Length,"expires_in_seconds",90);
            }
            if(tool=="remove_live_line")
            {
                LineRemoval r;if(!LineRemovals.TryGetValue(Router.Text(a,"quote_id"),out r)||r.Used||r.Expires<DateTime.UtcNow||r.Session!=Runtime.Session)throw new Exception("LINE_QUOTE_EXPIRED_OR_USED");
                RequireReplacement(r.Line,r.Replacement);
                if(tm.GetLineName(r.Line)!=r.Name||tm.GetLineName(r.Replacement)!=r.ReplacementName||!SameStops(r.Line,r.Stops)||!SameStops(r.Replacement,r.ReplacementStops))throw new Exception("LINE_CHANGED_SINCE_QUOTE");
                r.Used=true;tm.ReleaseLine(r.Line);if((tm.m_lines.m_buffer[r.Line].m_flags&TransportLine.Flags.Created)!=0)throw new Exception("OUTCOME_UNKNOWN_LINE_REMOVAL_INSPECT");
                return Json.Object("removed_line",r.Line,"name",r.Name,"replacement_line_id",r.Replacement,"note","Native ReleaseLine; station buildings and physical tracks preserved. All former stop locations covered by operating replacement.");
            }
            throw new Exception("UNKNOWN_TRANSIT_EDITING_TOOL");
        }
    }
}
