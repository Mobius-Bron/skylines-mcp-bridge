using System;
using System.Collections.Generic;
using ColossalFramework;
using ColossalFramework.UI;

namespace AutoCities
{
    internal static class CityManagement
    {
        public static object Execute(string tool, Dictionary<string, object> args)
        {
            switch (tool)
            {
                case "get_economy":
                {
                    var economy = Singleton<EconomyManager>.instance;
                    var services = new List<object>();
                    foreach (string name in new[] { "Residential", "Commercial", "Industrial", "Office", "Electricity", "Water", "Road", "Garbage", "HealthCare", "Education", "PoliceDepartment", "FireDepartment", "PublicTransport", "Beautification" })
                    {
                        if (!Enum.IsDefined(typeof(ItemClass.Service), name)) continue;
                        var service = (ItemClass.Service)Enum.Parse(typeof(ItemClass.Service), name);
                        long income, expense;
                        economy.GetIncomeAndExpenses(service, ItemClass.SubService.None, ItemClass.Level.None, out income, out expense);
                        services.Add(Json.Object("service", name, "income_raw", income.ToString(), "expense_raw", expense.ToString(), "budget_day", economy.GetBudget(service, ItemClass.SubService.None, false), "budget_night", economy.GetBudget(service, ItemClass.SubService.None, true)));
                    }
                    var district = Singleton<DistrictManager>.instance.m_districts.m_buffer[0];
                    return Json.Object("cash_display", economy.LastCashAmount / 100.0, "cash_delta_raw", economy.LastCashDelta.ToString(), "cash_delta_display", economy.LastCashDelta / 100.0,
                        "period", "native economy reporting window; same underlying values as game economy UI", "services", services,
                        "happiness", district.m_finalHappiness, "crime_rate", district.m_finalCrimeRate, "unemployment", district.GetUnemployment());
                }
                case "get_progression":
                {
                    var manager = Singleton<UnlockManager>.instance;
                    var items = new List<object>();
                    foreach (var pair in manager.m_allMilestones)
                    {
                        var info = pair.Value;
                        if (info == null || !info.name.StartsWith("Milestone", StringComparison.Ordinal)) continue;
                        var progress = info.GetLocalizedProgress();
                        items.Add(Json.Object("id", info.name, "name", info.GetLocalizedName(), "unlocked", manager.Unlocked(info), "current", progress.m_current, "target", progress.m_max, "description", progress.m_description, "progress", progress.m_progress));
                    }
                    var features = new List<object>();
                    foreach (UnlockManager.Feature feature in Enum.GetValues(typeof(UnlockManager.Feature)))
                        if (feature != UnlockManager.Feature.None) features.Add(Json.Object("name", feature.ToString(), "unlocked", manager.Unlocked(feature)));
                    return Json.Object("milestones", items, "features", features);
                }
                case "rename_road":
                {
                    ushort id = (ushort)Router.Number(args, "segment_id", 1, 65535);
                    string name = Router.Text(args, "name");
                    if (name.Length > 80) throw new Exception("ROAD_NAME_TOO_LONG");
                    var manager = Singleton<NetManager>.instance;
                    var segment = manager.m_segments.m_buffer[id];
                    if ((segment.m_flags & NetSegment.Flags.Created) == 0 || segment.Info.m_class.m_service != ItemClass.Service.Road) throw new Exception("ROAD_NOT_FOUND");
                    bool result = false;
                    var operation = manager.SetSegmentName(id, name);
                    try { while (operation.MoveNext()) result = operation.Current; }
                    finally { operation.Dispose(); }
                    return Json.Object("accepted", result, "segment_id", id, "name", manager.GetSegmentName(id), "note", "Native whole-road naming operation; naturally earned platform achievements refresh asynchronously.");
                }
                case "get_ui_state":
                {
                    var panel = UIView.library.Get<UnlockingPanel>("UnlockingPanel");
                    return Json.Object("milestone_panel_visible", panel != null && panel.component.isVisible, "modal_input", UIView.HasModalInput(), "forced_paused", Singleton<SimulationManager>.instance.ForcedSimulationPaused);
                }
                case "dismiss_milestone":
                {
                    var panel = UIView.library.Get<UnlockingPanel>("UnlockingPanel");
                    if (panel == null || !panel.component.isVisible) return Json.Object("closed", false, "reason", "milestone_panel_not_visible");
                    panel.Hide();
                    return Json.Object("closed", true, "note", "Native milestone Hide schedules removal of its forced pause. Verify current city state before running simulation.");
                }
                case "list_info_views":
                {
                    var items = new List<object>();
                    var manager = Singleton<InfoManager>.instance;
                    foreach (InfoManager.InfoMode mode in Enum.GetValues(typeof(InfoManager.InfoMode)))
                        items.Add(Json.Object("name", mode.ToString(), "available", manager.IsInfoModeAvailable(mode), "unlocked", Singleton<UnlockManager>.instance.Unlocked(mode)));
                    return Json.Object("items", items, "current", manager.CurrentMode.ToString());
                }
                case "set_info_view":
                {
                    string name = Router.Text(args, "mode");
                    if (!Enum.IsDefined(typeof(InfoManager.InfoMode), name)) throw new Exception("INVALID_INFO_VIEW");
                    var mode = (InfoManager.InfoMode)Enum.Parse(typeof(InfoManager.InfoMode), name);
                    var manager = Singleton<InfoManager>.instance;
                    if (mode != InfoManager.InfoMode.None && (!manager.IsInfoModeAvailable(mode) || !Singleton<UnlockManager>.instance.Unlocked(mode))) throw new Exception("INFO_VIEW_LOCKED_OR_UNAVAILABLE");
                    manager.SetCurrentMode(mode, InfoManager.SubInfoMode.Default);
                    return Json.Object("requested", name, "current", manager.CurrentMode.ToString(), "note", "Native view transition finishes over frames; this does not directly award achievements.");
                }
                default: throw new Exception("UNKNOWN_MANAGEMENT_TOOL");
            }
        }
    }
}
