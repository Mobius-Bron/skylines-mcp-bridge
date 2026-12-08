using System;
using System.Collections.Generic;
using System.Reflection;
using ColossalFramework;
using ColossalFramework.UI;

namespace AutoCities
{
    // Runs on Unity's main thread even when a milestone forces simulation to pause.
    internal static class MilestoneGuardian
    {
        static readonly FieldInfo Registered=typeof(UnlockManager).GetField("m_UnlockingPanel",BindingFlags.NonPublic|BindingFlags.Instance);
        static readonly FieldInfo Modal=typeof(UnlockingPanel).GetField("m_IsModal",BindingFlags.NonPublic|BindingFlags.Instance);
        static readonly FieldInfo Congrats=typeof(UnlockingPanel).GetField("m_Congrats",BindingFlags.NonPublic|BindingFlags.Instance);
        static readonly FieldInfo Current=typeof(UnlockingPanel).GetField("m_CurrentMilestone",BindingFlags.NonPublic|BindingFlags.Instance);
        static bool enabled,pending,wasRunning;static string session,lastError;static int speed=3,requested,confirmed;static DateTime nextPoll,closeStarted;
        static UnlockingPanel closing;
        static readonly List<object> events=new List<object>();
        static UnlockingPanel Panel(){return Singleton<UnlockManager>.exists&&Registered!=null?(UnlockingPanel)Registered.GetValue(Singleton<UnlockManager>.instance):null;}
        static bool IsModal(UnlockingPanel p){return p!=null&&Modal!=null&&(bool)Modal.GetValue(p);}
        static bool IsCongrats(UnlockingPanel p){var c=p==null||Congrats==null?null:Congrats.GetValue(p) as UIComponent;return c!=null&&c.isVisible;}
        static bool Top(UnlockingPanel p){return p!=null&&UIView.GetModalComponent()==p.component;}
        static void Record(string action,UnlockingPanel p){var m=p==null||Current==null?null:Current.GetValue(p) as MilestoneInfo;events.Add(Json.Object("at_utc",DateTime.UtcNow.ToString("o"),"action",action,"milestone",m==null?null:m.name,"frame",Singleton<SimulationManager>.instance.m_currentFrameIndex));if(events.Count>64)events.RemoveAt(0);}
        internal static object Execute(string tool,Dictionary<string,object>a)
        {
            if(tool=="get_live_milestone_state")return State();
            if(tool=="set_live_milestone_guard"){
                enabled=Router.Flag(a,"enabled");speed=(int)Router.Number(a,"resume_speed",1,3);session=Runtime.Session;lastError=null;Record(enabled?"guard_enabled":"guard_disabled",Panel());return State();
            }
            var p=Panel();if(p==null)throw new Exception("REGISTERED_MILESTONE_PANEL_NOT_FOUND");
            if(tool=="show_live_milestone_panel"){
                if(UIView.HasModalInput())throw new Exception("OTHER_MODAL_ACTIVE");
                if(Router.Flag(a,"congratulations"))p.ShowModal();else p.Show();
                Record("native_panel_opened_without_unlock_change",p);return State();
            }
            if(tool=="dismiss_live_milestone"){
                if(!p.isVisible)return Json.Object("close_requested",false,"state",State());
                if(UIView.HasModalInput()&&!Top(p))throw new Exception("OTHER_MODAL_ABOVE_MILESTONE");
                BeginClose(p);return Json.Object("close_requested",true,"state",State());
            }
            throw new Exception("UNKNOWN_MILESTONE_TOOL");
        }
        static void BeginClose(UnlockingPanel p){wasRunning=!Singleton<SimulationManager>.instance.SimulationPaused;closing=p;pending=true;closeStarted=DateTime.UtcNow;requested++;Record("native_x_OnClosed_requested",p);p.OnClosed();}
        internal static object State(){var p=Panel();var top=UIView.GetModalComponent();var sm=Singleton<SimulationManager>.instance;return Json.Object("registered_panel_found",p!=null,"panel_name",p==null?null:p.name,"milestone_panel_visible",p!=null&&p.isVisible,"congratulations_visible",IsCongrats(p),"milestone_is_modal",IsModal(p),"milestone_is_top_modal",Top(p),"modal_input",UIView.HasModalInput(),"top_modal_name",top==null?null:top.name,"forced_paused",sm.ForcedSimulationPaused,"user_paused",sm.SimulationPaused,"speed",sm.SelectedSimulationSpeed,"simulation_frame",sm.m_currentFrameIndex,"guard_enabled",enabled&&session==Runtime.Session,"close_pending",pending,"close_requests",requested,"confirmed_closures",confirmed,"last_error",lastError,"events",events.ToArray());}
        internal static void Tick(){
            if(DateTime.UtcNow<nextPoll)return;nextPoll=DateTime.UtcNow.AddMilliseconds(200);
            try{
                if(!Runtime.CityLoaded)return;
                if(enabled&&session!=Runtime.Session){enabled=false;pending=false;return;}
                if(pending){
                    if(closing!=null&&!closing.isVisible&&!IsModal(closing)&&!Singleton<SimulationManager>.instance.ForcedSimulationPaused){
                        pending=false;confirmed++;Record("panel_hidden_and_forced_pause_released",closing);
                        if(enabled&&wasRunning&&!UIView.HasModalInput())Singleton<SimulationManager>.instance.AddAction(delegate{var sm=Singleton<SimulationManager>.instance;if(enabled&&session==Runtime.Session&&!sm.SimulationPaused&&!sm.ForcedSimulationPaused)sm.SelectedSimulationSpeed=speed;});
                        return;
                    }
                    if((DateTime.UtcNow-closeStarted).TotalSeconds>5){lastError="NATIVE_CLOSE_NOT_CONFIRMED";pending=false;enabled=false;Record(lastError,closing);}return;
                }
                if(!enabled)return;var p=Panel();
                // Leave manually opened progression pages, options and all other dialogs alone.
                if(p!=null&&p.isVisible&&IsModal(p)&&IsCongrats(p)&&Top(p))BeginClose(p);
            }catch(Exception ex){lastError=ex.GetType().Name+":"+ex.Message;enabled=false;Runtime.Log("Milestone guardian disabled: "+lastError);}
        }
    }
}
