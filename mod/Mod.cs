using System;
using ICities;
using UnityEngine;

namespace AutoCities
{
    public sealed class Mod : IUserMod
    {
        public string Name { get { return "AutoCities Bridge"; } }
        public string Description { get { return "Authenticated local MCP control for Cities: Skylines 1."; } }
        public void OnEnabled()
        {
            if (BridgePump.Instance != null) return;
            var host = new GameObject("AutoCitiesBridge");
            UnityEngine.Object.DontDestroyOnLoad(host);
            host.AddComponent<BridgePump>();
        }
        public void OnDisabled()
        {
            if (BridgePump.Instance != null) UnityEngine.Object.Destroy(BridgePump.Instance.gameObject);
        }
    }
    public sealed class Loader : LoadingExtensionBase
    {
        public override void OnLevelLoaded(LoadMode mode)
        {
            Runtime.CityLoaded = mode == LoadMode.NewGame || mode == LoadMode.LoadGame || mode == LoadMode.NewGameFromScenario;
            Runtime.NewSession();
            if (Runtime.CityLoaded && Runtime.AchievementCompatibility)
                ColossalFramework.Singleton<SimulationManager>.instance.AddAction(() => {
                    ColossalFramework.Singleton<SimulationManager>.instance.m_metaData.m_disableAchievements = SimulationMetaData.MetaBool.False;
                });
        }
        public override void OnLevelUnloading() { Runtime.CityLoaded = false; Runtime.NewSession(); }
    }
    internal static class Runtime
    {
        public const string Version = "0.2.0";
        public static volatile bool CityLoaded;
        public static volatile bool AchievementCompatibility = true;
        public static string Session = Guid.NewGuid().ToString("N");
        public static void NewSession() { Session = Guid.NewGuid().ToString("N"); }
        public static void Log(string message) { Debug.Log("[AutoCities] " + message); }
    }
    public sealed class BridgePump : MonoBehaviour
    {
        internal static BridgePump Instance;
        void Awake() { Instance = this; Bridge.Start(); }
        void Update() { Bridge.Pump(); }
        void OnDestroy() { Bridge.Stop(); Instance = null; }
        void OnApplicationQuit() { Bridge.Stop(); }
    }
}
