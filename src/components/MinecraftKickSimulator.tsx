import React, { useState } from 'react';
import { AppConfig, WhitelistEntry } from '../types';
import { 
  ShieldAlert, 
  CheckCircle2, 
  ExternalLink, 
  RotateCcw, 
  ArrowRight, 
  Sparkles, 
  User, 
  Terminal, 
  Wifi, 
  Server,
  Key,
  ShieldCheck,
  Zap,
  Globe
} from 'lucide-react';

interface MinecraftKickSimulatorProps {
  config: AppConfig;
  entries: WhitelistEntry[];
  onAddWhitelist: (entry: WhitelistEntry) => void;
  onRemoveWhitelist?: (username: string) => void;
  onNavigateToDiscord: () => void;
}

export const MinecraftKickSimulator: React.FC<MinecraftKickSimulatorProps> = ({
  config,
  entries,
  onAddWhitelist,
  onRemoveWhitelist,
  onNavigateToDiscord,
}) => {
  const [testPlayer, setTestPlayer] = useState('Steve_Gamer');
  const [platform, setPlatform] = useState<'JAVA' | 'BEDROCK'>('JAVA');
  const [connectionState, setConnectionState] = useState<'idle' | 'connecting' | 'rejected' | 'connected'>('idle');
  const [activeTab, setActiveTab] = useState<'screen' | 'logs'>('screen');
  const [simLogs, setSimLogs] = useState<string[]>([
    '[SyncWhitelist Gateway] Proxy listening on 0.0.0.0:25565.',
    '[SyncWhitelist Gateway] Gateway Bouncer active. Unwhitelisted players will be disconnected with Discord invite.',
  ]);

  const inviteUrl = config.discordInvite || 'https://discord.gg/syncwhitelist';

  const isWhitelisted = (name: string) => {
    return entries.some((e) => e.username.toLowerCase() === name.trim().toLowerCase());
  };

  const handleSimulateJoin = () => {
    const cleanName = testPlayer.trim();
    if (!cleanName) return;

    setConnectionState('connecting');
    const newLogs: string[] = [
      `[Client] Connecting to proxy.syncwhitelist.net:25565 as '${cleanName}' (${platform})...`,
      `[Velocity-Proxy] Handshake received from 192.168.1.104 for player '${cleanName}'.`,
      `[Velocity-Gateway] Querying plugins/syncwhitelist/whitelist.json for '${cleanName}'...`,
    ];

    setTimeout(() => {
      if (isWhitelisted(cleanName)) {
        newLogs.push(`[Velocity-Gateway] MATCH FOUND: '${cleanName}' is whitelisted!`);
        newLogs.push(`[Velocity-Gateway] ResultedEvent.ComponentResult.allowed() invoked.`);
        newLogs.push(`[Velocity-Forwarding] Routing '${cleanName}' to backend Paper server 'Lobby' (127.0.0.1:25565)...`);
        newLogs.push(`[Paper-Lobby] Player '${cleanName}' joined the game!`);
        setSimLogs((prev) => [...prev, ...newLogs]);
        setConnectionState('connected');
      } else {
        newLogs.push(`[Velocity-Gateway] DENIED: '${cleanName}' NOT found in whitelist.json!`);
        newLogs.push(`[Velocity-Gateway] Intercepting connection. Paper backend connection PREVENTED.`);
        newLogs.push(`[Velocity-Gateway] Rendering Adventure Component kick screen with Discord invite URL.`);
        newLogs.push(`[Client] Disconnected by Velocity: Not Whitelisted.`);
        setSimLogs((prev) => [...prev, ...newLogs]);
        setConnectionState('rejected');
      }
    }, 600);
  };

  const handleQuickWhitelist = () => {
    const cleanName = testPlayer.trim();
    if (!cleanName) return;

    const newEntry: WhitelistEntry = {
      id: Math.random().toString(36).substring(2, 9),
      username: cleanName,
      platform,
      discordId: '109283746591029384',
      discordTag: 'PlayerDiscord#1337',
      timestamp: Date.now(),
    };

    onAddWhitelist(newEntry);
    setSimLogs((prev) => [
      ...prev,
      `[Discord-Bot] Added '${cleanName}' (${platform}) to whitelist.json via instant link.`,
    ]);
    // Re-test connection immediately
    setTimeout(() => {
      setConnectionState('connecting');
      setTimeout(() => {
        setConnectionState('connected');
        setSimLogs((prev) => [
          ...prev,
          `[Velocity-Gateway] Retry successful: '${cleanName}' is now recognized and allowed through to Lobby!`,
        ]);
      }, 500);
    }, 300);
  };

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-gradient-to-r from-emerald-950/40 via-[#181a1f] to-teal-950/30 rounded-2xl border border-emerald-500/20 p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="p-1 rounded-lg bg-emerald-500/20 text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold text-white">Velocity Gateway Bouncer &amp; Kick Screen Simulator</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                100% Client-Side Velocity
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-300 border border-blue-500/20">
                0 Backend Plugins Needed
              </span>
            </div>
            <p className="text-xs text-neutral-300 max-w-3xl leading-relaxed">
              When unwhitelisted players attempt to join, <strong>SyncWhitelist Velocity</strong> halts them at the proxy gateway before they can connect to Paper. It presents a rich Minecraft disconnect screen directing them to your Discord. Test the experience live below!
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onNavigateToDiscord}
              className="px-3.5 py-2 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white text-xs font-semibold flex items-center space-x-1.5 shadow-md transition-all cursor-pointer"
            >
              <span>Go to Discord Panel</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Simulator Controls & Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Test Control Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#18191c] p-5 rounded-2xl border border-white/5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <User className="w-4 h-4 text-emerald-400" />
                <span>Simulate Player Login</span>
              </h3>
              <span className="text-[10px] text-neutral-400 font-mono">Gateway Test</span>
            </div>

            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-neutral-300">Minecraft Username</label>
              <div className="relative">
                <input
                  type="text"
                  value={testPlayer}
                  onChange={(e) => {
                    setTestPlayer(e.target.value);
                    setConnectionState('idle');
                  }}
                  placeholder="Enter Minecraft name (e.g. Steve)"
                  className="w-full bg-[#101114] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            {/* Platform Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-neutral-300">Edition / Platform</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPlatform('JAVA')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                    platform === 'JAVA'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                      : 'bg-white/5 text-neutral-400 border-white/5 hover:bg-white/10'
                  }`}
                >
                  <span>Java Edition</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlatform('BEDROCK')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                    platform === 'BEDROCK'
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/50'
                      : 'bg-white/5 text-neutral-400 border-white/5 hover:bg-white/10'
                  }`}
                >
                  <span>Bedrock ({config.bedrockPrefix || '.'})</span>
                </button>
              </div>
            </div>

            {/* Quick Status Tag */}
            <div className="p-3 rounded-xl bg-[#101114] border border-white/5 flex items-center justify-between text-xs">
              <span className="text-neutral-400">Whitelist Database:</span>
              {isWhitelisted(testPlayer) ? (
                <span className="font-semibold text-emerald-400 flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Whitelisted</span>
                </span>
              ) : (
                <span className="font-semibold text-amber-400 flex items-center space-x-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Unwhitelisted (Blocked)</span>
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleSimulateJoin}
                disabled={connectionState === 'connecting' || !testPlayer.trim()}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-extrabold text-xs flex items-center justify-center space-x-2 shadow-lg disabled:opacity-50 transition-all cursor-pointer active:scale-98"
              >
                {connectionState === 'connecting' ? (
                  <>
                    <RotateCcw className="w-4 h-4 animate-spin" />
                    <span>Connecting to Velocity...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Attempt Connection to Proxy</span>
                  </>
                )}
              </button>

              {!isWhitelisted(testPlayer) && (
                <button
                  type="button"
                  onClick={handleQuickWhitelist}
                  className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all border border-white/10 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Whitelist '{testPlayer}' Instantly</span>
                </button>
              )}
            </div>
          </div>

          {/* Whitelisted Players list card */}
          <div className="bg-[#18191c] p-4 rounded-2xl border border-white/5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">Whitelisted Players ({entries.length})</span>
              <span className="text-[10px] text-emerald-400 font-mono">whitelist.json</span>
            </div>
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  onClick={() => {
                    setTestPlayer(entry.username);
                    setPlatform(entry.platform);
                    setConnectionState('idle');
                  }}
                  className={`p-2 rounded-xl border flex items-center justify-between text-xs cursor-pointer transition-colors ${
                    testPlayer.toLowerCase() === entry.username.toLowerCase()
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-white'
                      : 'bg-[#101114] border-white/5 text-neutral-300 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span className="font-mono font-medium">{entry.username}</span>
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-neutral-400">
                    {entry.platform}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Authentic Minecraft Disconnect Screen or Allowed Portal */}
        <div className="lg:col-span-8 space-y-4">
          {/* Sub Header Selector */}
          <div className="flex items-center justify-between bg-[#18191c] px-4 py-2.5 rounded-2xl border border-white/5">
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-neutral-400">Display View:</span>
              <button
                onClick={() => setActiveTab('screen')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  activeTab === 'screen' ? 'bg-white/10 text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Minecraft Disconnect Screen
              </button>
              <button
                onClick={() => setActiveTab('logs')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  activeTab === 'logs' ? 'bg-white/10 text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Velocity Gateway Logs
              </button>
            </div>

            <div className="text-[11px] text-neutral-400 flex items-center space-x-1.5 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Proxy Port: 25565</span>
            </div>
          </div>

          {activeTab === 'screen' && (
            <div className="rounded-2xl border border-white/10 overflow-hidden shadow-2xl relative">
              {/* Authentically Styled Minecraft Screen Simulation */}
              <div 
                className="min-h-[440px] flex flex-col items-center justify-center p-6 text-center select-none"
                style={{
                  backgroundColor: '#1b1b1b',
                  backgroundImage: 'radial-gradient(#262626 15%, transparent 16%), radial-gradient(#222 15%, transparent 16%)',
                  backgroundSize: '16px 16px',
                  backgroundPosition: '0 0, 8px 8px',
                }}
              >
                {/* State: IDLE */}
                {connectionState === 'idle' && (
                  <div className="max-w-md space-y-4 text-center py-10">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center text-emerald-400">
                      <Globe className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">Minecraft Client Ready</h4>
                      <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                        Ready to simulate player <strong className="text-emerald-400">{testPlayer}</strong> connecting to <code className="text-neutral-300">mc.syncwhitelist.net</code>. Click the "Attempt Connection" button to test the Gateway Bouncer!
                      </p>
                    </div>
                    <button
                      onClick={handleSimulateJoin}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition-all cursor-pointer shadow-lg"
                    >
                      Connect to Server
                    </button>
                  </div>
                )}

                {/* State: CONNECTING */}
                {connectionState === 'connecting' && (
                  <div className="space-y-3 py-12">
                    <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="text-sm font-minecraft font-medium text-neutral-300">
                      Connecting to the server...
                    </p>
                    <p className="text-xs font-mono text-neutral-500">
                      Velocity Gateway inspecting LoginEvent...
                    </p>
                  </div>
                )}

                {/* State: REJECTED - Real Authentic Minecraft Disconnect Screen */}
                {connectionState === 'rejected' && (
                  <div className="w-full max-w-lg space-y-6 py-6 animate-fadeIn">
                    {/* Disconnected Header */}
                    <div className="space-y-1">
                      <h3 className="text-lg md:text-xl font-bold text-white tracking-wide font-sans">
                        Disconnected from Server
                      </h3>
                      <p className="text-[11px] text-neutral-400 font-mono">
                        Connection refused by Velocity Proxy Gateway (Bouncer)
                      </p>
                    </div>

                    {/* Kick Box Card (Matches Adventure Component Kick Screen) */}
                    <div className="bg-black/80 border-2 border-[#333] rounded-lg p-5 shadow-inner text-left font-mono text-xs md:text-sm leading-relaxed space-y-2">
                      <div className="text-red-400 font-bold text-center text-sm md:text-base tracking-wide">
                        [ SyncWhitelist NETWORK ]
                      </div>
                      <div className="text-white text-center font-medium">
                        You are not whitelisted on this server!
                      </div>
                      
                      <div className="text-neutral-500 text-center font-sans tracking-widest text-xs">
                        ------------------------------------------------
                      </div>

                      <div className="text-yellow-300 text-center">
                        Join our Discord server to whitelist yourself:
                      </div>

                      <div className="text-center py-1">
                        <a
                          href={inviteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded bg-blue-900/60 hover:bg-blue-800/80 text-cyan-300 underline font-bold border border-cyan-500/40 transition-colors"
                        >
                          <span>{inviteUrl}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      <div className="text-neutral-500 text-center font-sans tracking-widest text-xs">
                        ------------------------------------------------
                      </div>

                      <div className="text-emerald-400 text-center font-medium">
                        Go to <span className="text-white font-bold">#whitelist</span> and click <span className="text-white font-bold">[Request Whitelist]</span>!
                      </div>
                    </div>

                    {/* Minecraft Styled Bottom Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                      <button
                        onClick={handleQuickWhitelist}
                        className="w-full sm:w-auto px-5 py-2.5 bg-[#3c7a3c] hover:bg-[#489448] active:bg-[#2d5d2d] text-white text-xs font-bold rounded border-2 border-[#2b582b] shadow-md transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        <span>Whitelist &amp; Rejoin Now</span>
                      </button>

                      <button
                        onClick={onNavigateToDiscord}
                        className="w-full sm:w-auto px-5 py-2.5 bg-[#404e5c] hover:bg-[#4e5f70] active:bg-[#333e49] text-white text-xs font-bold rounded border-2 border-[#2d3740] shadow-md transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <span>Open Discord Verification</span>
                      </button>

                      <button
                        onClick={() => setConnectionState('idle')}
                        className="w-full sm:w-auto px-5 py-2.5 bg-[#2d2d2d] hover:bg-[#383838] active:bg-[#222] text-neutral-300 text-xs font-bold rounded border-2 border-[#1f1f1f] shadow-md transition-all cursor-pointer"
                      >
                        Back to Server List
                      </button>
                    </div>

                    {/* Bouncer Protection Badge */}
                    <div className="bg-red-950/40 border border-red-500/30 rounded-xl p-3 text-left flex items-start space-x-2.5 text-xs">
                      <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-red-300">Protected Backend Servers:</span>{' '}
                        <span className="text-neutral-300">
                          The player was disconnected right at the Velocity proxy. <strong>No packets reached your Paper lobby or backend nodes!</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* State: CONNECTED - Whitelisted Player Success */}
                {connectionState === 'connected' && (
                  <div className="w-full max-w-lg space-y-6 py-6 animate-fadeIn">
                    <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-950/50">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-xl font-bold text-white tracking-wide">
                        Welcome to SyncWhitelist!
                      </h3>
                      <p className="text-xs text-emerald-400 font-mono">
                        Player '{testPlayer}' is Whitelisted &amp; Allowed Through Gateway
                      </p>
                    </div>

                    <div className="bg-black/60 border border-emerald-500/30 rounded-xl p-4 text-left font-mono text-xs space-y-2">
                      <div className="flex items-center justify-between text-neutral-300">
                        <span>Connected Server:</span>
                        <span className="text-emerald-400 font-bold">Paper 26.2 (Lobby Hub)</span>
                      </div>
                      <div className="flex items-center justify-between text-neutral-300">
                        <span>Velocity Forwarding:</span>
                        <span className="text-cyan-300">velocity.secret (Modern Player Info)</span>
                      </div>
                      <div className="flex items-center justify-between text-neutral-300">
                        <span>Ping Latency:</span>
                        <span className="text-emerald-400">12ms (Optimal)</span>
                      </div>
                      <div className="flex items-center justify-between text-neutral-300">
                        <span>Backend Paper Plugin:</span>
                        <span className="text-amber-300">0 Plugins Required</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-center space-x-3 pt-2">
                      <button
                        onClick={() => setConnectionState('idle')}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all cursor-pointer"
                      >
                        Disconnect / Return to Test
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="bg-[#101114] border border-white/10 rounded-2xl p-4 font-mono text-xs text-neutral-300 space-y-1 h-[440px] overflow-y-auto scrollbar-thin shadow-inner">
              <div className="text-neutral-500 border-b border-white/5 pb-2 mb-2 flex items-center justify-between">
                <span>Velocity 4.3.0 Gateway Bouncer Console</span>
                <span className="text-[10px] text-emerald-400">LIVE LOGS</span>
              </div>
              {simLogs.map((log, idx) => {
                const isError = log.includes('DENIED') || log.includes('BLOCKED');
                const isSuccess = log.includes('MATCH FOUND') || log.includes('allowed()') || log.includes('joined');
                const isWarn = log.includes('PREVENTED');
                return (
                  <div
                    key={idx}
                    className={`py-0.5 leading-relaxed ${
                      isError
                        ? 'text-red-400 font-semibold'
                        : isSuccess
                        ? 'text-emerald-400 font-semibold'
                        : isWarn
                        ? 'text-amber-400'
                        : 'text-neutral-300'
                    }`}
                  >
                    {log}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
