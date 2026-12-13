using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

namespace AthanTimeAudioMuter {
    [ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]
    internal class MMDeviceEnumeratorComObject { }

    [Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IMMDeviceEnumerator {
        [PreserveSig] int EnumAudioEndpoints(int dataFlow, int dwStateMask, out IMMDeviceCollection ppDevices);
        [PreserveSig] int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice ppEndpoint);
    }

    [Guid("0BD7A1BE-7A1A-44DB-8397-CC5392387B5E"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IMMDeviceCollection {
        [PreserveSig] int GetCount(out uint pcDevices);
        [PreserveSig] int Item(uint nDevice, out IMMDevice ppDevice);
    }

    [Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IMMDevice {
        [PreserveSig] int Activate(ref Guid iid, int dwClsCtx, IntPtr pActivationParams, [MarshalAs(UnmanagedType.IUnknown)] out object ppInterface);
        [PreserveSig] int OpenPropertyStore(int stgmAccess, out IntPtr ppProperties);
        [PreserveSig] int GetId([MarshalAs(UnmanagedType.LPWStr)] out string ppstrId);
    }

    // Never expose GetAudioSessionControl/GetSimpleAudioVolume (vtable slots 3-4): passing a non-session GUID creates new sessions and floods PolicyConfig.
    [Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IAudioSessionManager2 {
        [PreserveSig] int _ReservedSlot3_DoNotCall();
        [PreserveSig] int _ReservedSlot4_DoNotCall();
        [PreserveSig] int GetSessionEnumerator(out IAudioSessionEnumerator SessionEnum);
    }

    [Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IAudioSessionEnumerator {
        [PreserveSig] int GetCount(out int SessionCount);
        [PreserveSig] int GetSession(int SessionIndex, [MarshalAs(UnmanagedType.IUnknown)] out object Session);
    }

    [Guid("bfb7ff88-7239-4fc9-8fa2-07c950be9c6d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IAudioSessionControl2 {
        [PreserveSig] int GetState(out int pRetVal);
        [PreserveSig] int GetDisplayName(out IntPtr pRetVal);
        [PreserveSig] int SetDisplayName(IntPtr Value, IntPtr EventContext);
        [PreserveSig] int GetIconPath(out IntPtr pRetVal);
        [PreserveSig] int SetIconPath(IntPtr Value, IntPtr EventContext);
        [PreserveSig] int GetGroupingParam(out Guid pRetVal);
        [PreserveSig] int SetGroupingParam(IntPtr Override, IntPtr EventContext);
        [PreserveSig] int RegisterAudioSessionNotification(IntPtr NewNotifications);
        [PreserveSig] int UnregisterAudioSessionNotification(IntPtr NewNotifications);
        [PreserveSig] int GetSessionIdentifier([MarshalAs(UnmanagedType.LPWStr)] out string pRetVal);
        [PreserveSig] int GetSessionInstanceIdentifier([MarshalAs(UnmanagedType.LPWStr)] out string pRetVal);
        [PreserveSig] int GetProcessId(out uint pRetVal);
        [PreserveSig] int IsSystemSoundsSession();
    }

    [Guid("87CE5498-68D6-44E5-9215-6DA47EF883D8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface ISimpleAudioVolume {
        [PreserveSig] int SetMasterVolume(float fLevel, IntPtr EventContext);
        [PreserveSig] int GetMasterVolume(out float pfLevel);
        [PreserveSig] int SetMute([MarshalAs(UnmanagedType.Bool)] bool bMute, IntPtr EventContext);
        [PreserveSig] int GetMute([MarshalAs(UnmanagedType.Bool)] out bool pbMute);
    }

    class Program {
        const int eRender = 0;
        const int DEVICE_STATE_ACTIVE = 1;
        const int AudioSessionStateActive = 1;
        const int CLSCTX_ALL = 23;
        const int MaxSessionsPerDevice = 256;
        const int MaxWatchMs = 10 * 60 * 1000; // Hard 10-minute ceiling so watch can never run forever

        static Guid IID_IAudioSessionManager2 = typeof(IAudioSessionManager2).GUID;

        static readonly HashSet<string> mutedByUs = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        static readonly HashSet<uint> excludedPids = new HashSet<uint>();
        static readonly HashSet<string> excludedExePaths = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        static readonly Dictionary<uint, string> pathCache = new Dictionary<uint, string>();
        static string stateFilePath;
        static readonly object sync = new object();

        [DllImport("kernel32.dll", SetLastError = true)]
        static extern IntPtr OpenProcess(uint access, bool inherit, uint pid);
        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool CloseHandle(IntPtr h);
        [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
        static extern bool QueryFullProcessImageName(IntPtr h, int flags, StringBuilder name, ref int size);
        [DllImport("psapi.dll", SetLastError = true)]
        static extern int EmptyWorkingSet(IntPtr hwProc);

        [MTAThread]
        static int Main(string[] args) {
            stateFilePath = Path.Combine(Path.GetTempPath(), "athantime_muted_sessions.txt");
            if (args.Length == 0) {
                Console.WriteLine("Usage: audio-muter <watch|mute|unmute|status|trim> [pids...]");
                return 1;
            }

            string cmd = args[0].ToLowerInvariant();
            int myPid = Process.GetCurrentProcess().Id;
            for (int i = 1; i < args.Length; i++) {
                uint pid;
                if (uint.TryParse(args[i], out pid) && pid > 0) excludedPids.Add(pid);
            }
            excludedPids.Add((uint)myPid);

            foreach (uint pid in new List<uint>(excludedPids)) {
                string p = GetProcessPath(pid);
                if (!string.IsNullOrEmpty(p) && pid != (uint)myPid) excludedExePaths.Add(p);
            }

            switch (cmd) {
                case "status":
                    Status();
                    return 0;
                case "mute":
                    LoadStateFile();
                    if (MuteAll(false) > 0) SaveStateFile();
                    Console.WriteLine("MUTED:" + mutedByUs.Count);
                    return 0;
                case "unmute":
                    LoadStateFile();
                    UnmuteAll();
                    ClearStateFile();
                    Console.WriteLine("UNMUTED");
                    return 0;
                case "watch":
                    KillOtherMuterProcesses(myPid);
                    Watch(args);
                    return 0;
                case "trim":
                    TrimWorkingSet(args);
                    Console.WriteLine("TRIMMED");
                    return 0;
            }
            return 1;
        }

        static void TrimWorkingSet(string[] args) {
            var targetPids = new List<uint>();
            for (int i = 1; i < args.Length; i++) {
                uint pid;
                if (uint.TryParse(args[i], out pid) && pid > 0) targetPids.Add(pid);
            }
            if (targetPids.Count == 0) {
                foreach (var p in Process.GetProcessesByName("AthanTime")) {
                    try { targetPids.Add((uint)p.Id); } catch { }
                }
            }
            foreach (uint pid in targetPids) {
                IntPtr h = OpenProcess(0x1F0FFF, false, pid);
                if (h != IntPtr.Zero) {
                    try { EmptyWorkingSet(h); } catch { } finally { CloseHandle(h); }
                }
            }
        }

        static void KillOtherMuterProcesses(int myPid) {
            try {
                foreach (var p in Process.GetProcessesByName("audio-muter")) {
                    try {
                        if (p.Id != myPid) p.Kill();
                    } catch { } finally {
                        try { p.Dispose(); } catch { }
                    }
                }
            } catch { }
        }

        static void Watch(string[] args) {
            int parentPid = 0;
            if (args.Length > 1) int.TryParse(args[1], out parentPid);

            // Hard fail-safe timer: even if a driver COM call hangs, restore and exit after MaxWatchMs + 5s.
            using (var hardWatchdog = new Timer(_ => {
                try { UnmuteAll(); ClearStateFile(); } catch { }
                Environment.Exit(0);
            }, null, MaxWatchMs + 5000, Timeout.Infinite)) {
                LoadStateFile();
                UnmuteAll();
                ClearStateFile();

                MuteAll(false);
                if (mutedByUs.Count > 0) SaveStateFile();
                Console.WriteLine("READY:MUTED:" + mutedByUs.Count);
                Console.Out.Flush();

                Process parentProc = null;
                if (parentPid > 0) {
                    try { parentProc = Process.GetProcessById(parentPid); } catch { }
                }

                var done = new ManualResetEvent(false);
                var input = new Thread(() => {
                    try {
                        string line;
                        while ((line = Console.ReadLine()) != null) {
                            string t = line.Trim().ToLowerInvariant();
                            if (t == "stop" || t == "unmute") break;
                        }
                    } catch { }
                    done.Set();
                });
                input.IsBackground = true;
                input.Start();

                var sw = Stopwatch.StartNew();
                while (!done.WaitOne(1500) && sw.ElapsedMilliseconds < MaxWatchMs) {
                    if (parentProc != null) {
                        try { if (parentProc.HasExited) break; } catch { break; }
                    }
                    try {
                        if (MuteAll(true) > 0) SaveStateFile();
                    } catch { }
                }

                UnmuteAll();
                ClearStateFile();
                Console.WriteLine("UNMUTED");
            }
        }

        static string GetProcessPath(uint pid) {
            if (pid == 0) return null;
            string cached;
            if (pathCache.TryGetValue(pid, out cached)) return cached;
            string result = null;
            IntPtr h = OpenProcess(0x1000, false, pid);
            if (h != IntPtr.Zero) {
                try {
                    var sb = new StringBuilder(1024);
                    int size = sb.Capacity;
                    if (QueryFullProcessImageName(h, 0, sb, ref size)) result = sb.ToString();
                } finally { CloseHandle(h); }
            }
            pathCache[pid] = result;
            return result;
        }

        static bool IsExcluded(uint pid) {
            if (pid == 0) return true;
            if (excludedPids.Contains(pid)) return true;
            string p = GetProcessPath(pid);
            if (p != null) {
                if (excludedExePaths.Contains(p)) return true;
                if (p.IndexOf("AthanTime", StringComparison.OrdinalIgnoreCase) >= 0) return true;
            }
            return false;
        }

        delegate void SessionAction(ISimpleAudioVolume vol, string key, uint pid, int state, bool isMuted);

        static void ProcessDevice(IMMDevice dev, string devTag, SessionAction action) {
            if (dev == null) return;
            object mgrObj = null;
            IAudioSessionEnumerator sessions = null;
            try {
                Guid iid = IID_IAudioSessionManager2;
                if (dev.Activate(ref iid, CLSCTX_ALL, IntPtr.Zero, out mgrObj) != 0 || mgrObj == null) return;
                var mgr = (IAudioSessionManager2)mgrObj;
                if (mgr.GetSessionEnumerator(out sessions) != 0 || sessions == null) return;

                int count;
                if (sessions.GetCount(out count) != 0) return;
                if (count > MaxSessionsPerDevice) count = MaxSessionsPerDevice;
                for (int s = 0; s < count; s++) {
                    object sessObj = null;
                    try {
                        if (sessions.GetSession(s, out sessObj) != 0 || sessObj == null) continue;
                        var ctl2 = sessObj as IAudioSessionControl2;
                        var vol = sessObj as ISimpleAudioVolume;
                        if (ctl2 == null || vol == null) continue;

                        if (ctl2.IsSystemSoundsSession() == 0) continue; // S_OK == 0 means system sounds session

                        uint pid;
                        ctl2.GetProcessId(out pid);
                        int state;
                        ctl2.GetState(out state);
                        string instId;
                        ctl2.GetSessionInstanceIdentifier(out instId);

                        bool muted;
                        if (vol.GetMute(out muted) != 0) continue;

                        action(vol, instId ?? ("pid_" + pid + "_" + devTag + "_" + s), pid, state, muted);
                    } catch {
                    } finally {
                        ReleaseCom(sessObj);
                    }
                }
            } catch {
            } finally {
                ReleaseCom(sessions);
                ReleaseCom(mgrObj);
            }
        }

        static void ForEachSession(bool onlyDefaultEndpoints, SessionAction action) {
            IMMDeviceEnumerator enumerator = null;
            IMMDeviceCollection devices = null;
            var processedIds = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            try {
                enumerator = (IMMDeviceEnumerator)new MMDeviceEnumeratorComObject();

                for (int role = 0; role <= 1; role++) {
                    IMMDevice defDev = null;
                    try {
                        if (enumerator.GetDefaultAudioEndpoint(eRender, role, out defDev) == 0 && defDev != null) {
                            string id;
                            if (defDev.GetId(out id) == 0 && !string.IsNullOrEmpty(id)) {
                                if (processedIds.Add(id)) {
                                    ProcessDevice(defDev, "def" + role, action);
                                }
                            }
                        }
                    } catch {
                    } finally {
                        ReleaseCom(defDev);
                    }
                }

                if (onlyDefaultEndpoints) return;

                if (enumerator.EnumAudioEndpoints(eRender, DEVICE_STATE_ACTIVE, out devices) != 0 || devices == null) return;
                uint devCount;
                if (devices.GetCount(out devCount) != 0) return;

                for (uint d = 0; d < devCount; d++) {
                    IMMDevice dev = null;
                    try {
                        if (devices.Item(d, out dev) != 0 || dev == null) continue;
                        string id;
                        if (dev.GetId(out id) == 0 && !string.IsNullOrEmpty(id)) {
                            if (!processedIds.Add(id)) continue;
                        }
                        ProcessDevice(dev, "dev" + d, action);
                    } catch {
                    } finally {
                        ReleaseCom(dev);
                    }
                }
            } catch {
            } finally {
                ReleaseCom(devices);
                ReleaseCom(enumerator);
            }
        }

        static void ReleaseCom(object o) {
            if (o != null && Marshal.IsComObject(o)) {
                try { Marshal.ReleaseComObject(o); } catch { }
            }
        }

        static int MuteAll(bool onlyDefaultEndpoints) {
            int newlyMuted = 0;
            lock (sync) {
                ForEachSession(onlyDefaultEndpoints, (vol, key, pid, state, isMuted) => {
                    if (state != AudioSessionStateActive || IsExcluded(pid) || isMuted) return;
                    if (vol.SetMute(true, IntPtr.Zero) == 0 && mutedByUs.Add(key)) newlyMuted++;
                });
            }
            return newlyMuted;
        }

        static void UnmuteAll() {
            lock (sync) {
                if (mutedByUs.Count == 0) return;
                ForEachSession(false, (vol, key, pid, state, isMuted) => {
                    if (isMuted && mutedByUs.Contains(key)) vol.SetMute(false, IntPtr.Zero);
                });
                mutedByUs.Clear();
            }
        }

        static void Status() {
            ForEachSession(false, (vol, key, pid, state, isMuted) => {
                string name = "?";
                try { name = pid == 0 ? "System Sounds" : Process.GetProcessById((int)pid).ProcessName; } catch { }
                Console.WriteLine(string.Format("PID={0,-7} {1,-24} state={2} muted={3} excluded={4}", pid, name, state, isMuted, IsExcluded(pid)));
            });
        }

        static void LoadStateFile() {
            try {
                if (!File.Exists(stateFilePath)) return;
                foreach (var line in File.ReadAllLines(stateFilePath)) {
                    var t = line.Trim();
                    if (t.Length > 0) mutedByUs.Add(t);
                }
            } catch { }
        }

        static void SaveStateFile() {
            try { File.WriteAllLines(stateFilePath, new List<string>(mutedByUs).ToArray()); } catch { }
        }

        static void ClearStateFile() {
            try { if (File.Exists(stateFilePath)) File.Delete(stateFilePath); } catch { }
        }
    }
}
