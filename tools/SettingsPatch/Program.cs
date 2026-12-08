using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Text;

// Run under the game's Mono, so String.GetHashCode matches PluginManager.
internal static class Program
{
    static int Main(string[] args)
    {
        try
        {
            bool apply = args.Length == 2 && args[0] == "--apply";
            if (!apply && !(args.Length == 1 && args[0] == "--inspect")) throw new Exception("Use --inspect, or --apply <existing backup directory>");
            if (apply && Process.GetProcessesByName("Cities").Length != 0) throw new Exception("Exit the game before changing its settings.");
            string data = Path.Combine(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Colossal Order"), "Cities_Skylines");
            string modPath = Path.Combine(Path.Combine(Path.Combine(data, "Addons"), "Mods"), "AutoCitiesBridge");
            string settings = Path.Combine(data, "userGameState.cgs");
            string key = "AutoCitiesBridge" + modPath.GetHashCode() + ".enabled";
            byte[] original = File.ReadAllBytes(settings);
            byte[] prefix, suffix; var booleans = new List<KeyValuePair<string, bool>>();
            using (var source = new MemoryStream(original))
            using (var reader = new BinaryReader(source, Encoding.UTF8))
            {
                if (new string(reader.ReadChars(4)) != "CGSF" || reader.ReadUInt16() != 4) throw new Exception("Unsupported settings format; no changes made.");
                int intCount = reader.ReadInt32(); if (intCount < 0 || intCount > 100000) throw new Exception("Invalid integer count");
                for (int i = 0; i < intCount; i++) { reader.ReadString(); reader.ReadInt32(); }
                int prefixEnd = (int)source.Position;
                prefix = new byte[prefixEnd]; Buffer.BlockCopy(original, 0, prefix, 0, prefixEnd);
                int boolCount = reader.ReadInt32(); if (boolCount < 0 || boolCount > 100000) throw new Exception("Invalid boolean count");
                for (int i = 0; i < boolCount; i++) booleans.Add(new KeyValuePair<string, bool>(reader.ReadString(), reader.ReadBoolean()));
                suffix = reader.ReadBytes((int)(source.Length - source.Position));
            }
            int index = booleans.FindIndex(pair => pair.Key == key);
            Console.WriteLine("Bridge setting key: " + key);
            Console.WriteLine("Current enabled value: " + (index < 0 ? "absent (false)" : booleans[index].Value.ToString()));
            if (!apply) return 0;
            if (!Directory.Exists(args[1])) throw new Exception("Backup directory must already exist");
            if (!File.Exists(Path.Combine(modPath, "AutoCitiesBridge.dll"))) throw new Exception("Deploy bridge DLL before enabling it");
            string backup = Path.Combine(Path.GetFullPath(args[1]), "userGameState-" + DateTime.UtcNow.ToString("yyyyMMddTHHmmssfff") + ".cgs");
            File.Copy(settings, backup, false);
            if (index < 0) booleans.Add(new KeyValuePair<string, bool>(key, true));
            else booleans[index] = new KeyValuePair<string, bool>(key, true);
            string temp = settings + ".autocities-new";
            using (var stream = new FileStream(temp, FileMode.CreateNew, FileAccess.Write))
            using (var writer = new BinaryWriter(stream, Encoding.UTF8))
            {
                writer.Write(prefix); writer.Write(booleans.Count);
                foreach (var pair in booleans) { writer.Write(pair.Key); writer.Write(pair.Value); }
                writer.Write(suffix);
            }
            File.Copy(temp, settings, true); File.Delete(temp);
            Console.WriteLine("Enabled only AutoCitiesBridge. Backup: " + backup);
            return 0;
        }
        catch (Exception ex) { Console.Error.WriteLine(ex.Message); return 1; }
    }
}
