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
  onNavigateToDiscord,
}) => {
  const [testPlayer, setTestPlayer] = useState('Steve_Gamer');
  const [platform, setPlatform] = useState<'JAVA' | 'BEDROCK'>('JAVA');
  const [connectionState, setConnectionState] = useState<'idle' | 'connecting' | 'rejected' | 'connected'>('idle');
  const [activeTab, setActiveTab] = useState<'screen' | 'logs'>('screen');
  const [simLogs, setSimLogs] = useState<string[]>([
    '[SyncWhitelist Paper] Paper 26.2 server listening on 0.0.0.0:25565.',
    '[SyncWhitelist Paper] Pre-login bouncer active on AsyncPlayerPreLoginEvent.',
  ]);

  const inviteUrl = config.discordInvite || 'https://discord.gg/zscraft';

  const isWhitelisted = (name: string) => {
    return entries.some((e) => e.username.toLowerCase() === name.trim().toLowerCase());
  };

  const handleSimulateJoin = () => {
    const cleanName = testPlayer.trim();
    if (!cleanName) return;

    setConnectionState('connecting');
    const newLogs: string[] = [
      `[Client] Connecting to play.zscraft.net:25565 as '${cleanName}' (${platform})...`,
      `[Paper 26.2] AsyncPlayerPreLoginEvent fired for player '${cleanName}'.`,
      `[SyncWhitelist] Querying plugins/SyncWhitelist/whitelist.json for '${cleanName}'...`,
    ];

    setTimeout(() => {
      if (isWhitelisted(cleanName)) {
        newLogs.push(`[SyncWhitelist] MATCH FOUND: '${cleanName}' is whitelisted!`);
        newLogs.push(`[SyncWhitelist] event.allow() invoked.`);
        newLogs.push(`[Paper 26.2] Player '${cleanName}' joined the server!`);
        setSimLogs((prev) => [...prev, ...newLogs]);
        setConnectionState('connected');
      } else {
        newLogs.push(`[SyncWhitelist] DENIED: '${cleanName}' NOT found in whitelist.json!`);
        newLogs.push(`[SyncWhitelist] Calling event.disallow(KICK_WHITELIST, kickMessage).`);
        newLogs.push(`[Client] Disconnected from Paper 26.2: Not Whitelisted.`);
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
      `[Discord-Bot] Added '${cleanName}' (${platform}) to plugins/SyncWhitelist/whitelist.json.`,
    ]);
    setTimeout(() => {
      setConnectionState('connecting');
      setTimeout(() => {
        setConnectionState('connected');
        setSimLogs((prev) => [
          ...prev,
          `[SyncWhitelist] Retry successful: '${cleanName}' is now whitelisted and allowed into Paper 26.2!`,
        ]);
      }, 500);
    }, 300);
  };

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-[#18191c] rounded-2xl border border-blue-500/30 p-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-neutral-400">Paper 26.2 · AsyncPlayerPreLoginEvent · Standalone Plugin</div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-blue-400" />
              <span>Paper 26.2 Bouncer &amp; Kick Screen Simulator</span>
            </h2>
            <p className="text-xs text-neutral-300 max-w-3xl leading-relaxed">
              When unwhitelisted players attempt to join, <strong>SyncWhitelist for Paper 26.2</strong> disconnects them during pre-login before they spawn and presents your customizable Discord invite screen. Test the flow below.
            </p>
          </div>

          <button
            onClick={onNavigateToDiscord}
            className="px-4 py-2 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white text-xs font-semibold flex items-center space-x-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Go to Discord Panel</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Simulator Controls & Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Test Control Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#18191c] p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <User className="w-4 h-4 text-blue-400" />
                <span>Simulate Player Login</span>
              </h3>
              <span className="text-[11px] text-neutral-400 font-mono">Paper 26.2</span>
            </div>

            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-neutral-300">Minecraft Username</label>
              <input
                type="text"
                value={testPlayer}
                onChange={(e) => {
                  setTestPlayer(e.target.value);
                  setConnectionState('idle');
                }}
                placeholder="Enter Minecraft name (e.g. Steve)"
                className="w-full bg-[#101114] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            {/* Platform Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-neutral-300">Edition / Platform</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPlatform('JAVA')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center transition-colors cursor-pointer ${
                    platform === 'JAVA'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                      : 'bg-white/5 text-neutral-400 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <span>Java Edition</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlatform('BEDROCK')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center transition-colors cursor-pointer ${
                    platform === 'BEDROCK'
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/50'
                      : 'bg-white/5 text-neutral-400 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <span>Bedrock ({config.bedrockPrefix || '.'})</span>
                </button>
              </div>
            </div>

            {/* Quick Status */}
            <div className="p-3 rounded-xl bg-[#101114] border border-white/10 flex items-center justify-between text-xs">
              <span className="text-neutral-400">Whitelist Status:</span>
              {isWhitelisted(testPlayer) ? (
                <span className="font-semibold text-emerald-400 flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Whitelisted</span>
                </span>
              ) : (
                <span className="font-semibold text-amber-400 flex items-center space-x-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Unwhitelisted</span>
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleSimulateJoin}
                disabled={connectionState === 'connecting' || !testPlayer.trim()}
                className="w-full py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-black font-bold text-xs flex items-center justify-center space-x-2 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {connectionState === 'connecting' ? (
                  <>
                    <RotateCcw className="w-4 h-4 animate-spin" />
                    <span>Connecting to Paper 26.2...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Connect to Paper Server</span>
                  </>
                )}
              </button>

              {!isWhitelisted(testPlayer) && (
                <button
                  type="button"
                  onClick={handleQuickWhitelist}
                  className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors border border-white/10 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Whitelist '{testPlayer}' Instantly</span>
                </button>
              )}
            </div>
          </div>

          {/* Whitelisted Players list card */}
          <div className="bg-[#18191c] p-4 rounded-2xl border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white tabular-nums">Whitelisted Players ({entries.length})</span>
              <span className="text-[11px] text-blue-400 font-mono">whitelist.json</span>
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
                      ? 'bg-blue-500/15 border-blue-500/40 text-white'
                      : 'bg-[#101114] border-white/10 text-neutral-300 hover:border-white/25'
                  }`}
                >
                  <span className="font-mono font-medium">{entry.username}</span>
                  <span className="text-[10px] font-mono text-neutral-400">
                    {entry.platform}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Authentic Minecraft Disconnect Screen or Allowed Portal */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between bg-[#18191c] px-4 py-2.5 rounded-2xl border border-white/10">
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-neutral-400">Display View:</span>
              <button
                onClick={() => setActiveTab('screen')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  activeTab === 'screen' ? 'bg-white/10 text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Minecraft Disconnect Screen
              </button>
              <button
                onClick={() => setActiveTab('logs')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  activeTab === 'logs' ? 'bg-white/10 text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Paper Console Logs
              </button>
            </div>

            <span className="text-[11px] text-neutral-400 font-mono">
              Paper 26.2 · Port 25565
            </span>
          </div>

          {activeTab === 'screen' && (
            <div className="rounded-2xl border border-white/10 overflow-hidden relative">
              <div
                className="min-h-[440px] flex flex-col items-center justify-center p-6 text-center select-none"
                style={{
                  backgroundColor: '#1b1b1b',
                  backgroundImage: 'radial-gradient(#262626 15%, transparent 16%), radial-gradient(#222 15%, transparent 16%)',
                  backgroundSize: '16px 16px',
                  backgroundPosition: '0 0, 8px 8px',
                }}
              >
                {connectionState === 'idle' && (
                  <div className="max-w-md space-y-4 text-center py-10">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center text-blue-400">
                      <Globe className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">Minecraft Client Ready</h4>
                      <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                        Ready to simulate player <strong className="text-blue-400">{testPlayer}</strong> connecting to your Paper 26.2 server.
                      </p>
                    </div>
                    <button
                      onClick={handleSimulateJoin}
                      className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 text-black text-xs font-bold transition-colors cursor-pointer"
                    >
                      Connect to Paper Server
                    </button>
                  </div>
                )}

                {connectionState === 'connecting' && (
                  <div className="space-y-3 py-12">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="text-sm font-medium text-neutral-300">
                      Connecting to the server...
                    </p>
                    <p className="text-xs font-mono text-neutral-500">
                      SyncWhitelist inspecting AsyncPlayerPreLoginEvent...
                    </p>
                  </div>
                )}

                {connectionState === 'rejected' && (
                  <div className="w-full max-w-lg space-y-6 py-6">
                    <div className="space-y-1">
                      <h3 className="text-lg md:text-xl font-bold text-white tracking-wide font-sans">
                        Disconnected from Server
                      </h3>
                      <p className="text-[11px] text-neutral-400 font-mono">
                        Connection refused by SyncWhitelist (Paper 26.2 Pre-Login)
                      </p>
                    </div>

                    <div className="bg-black/80 border border-[#333] rounded-lg p-5 text-left font-mono text-xs md:text-sm leading-relaxed space-y-2">
                      <div className="text-red-400 font-bold text-center text-sm md:text-base tracking-wide">
                        {config.kickMessageTitle.replace(/&[0-9a-fk-or]/gi, '')}
                      </div>
                      <div className="text-white text-center font-medium">
                        {config.kickMessageSubtitle.replace(/&[0-9a-fk-or]/gi, '')}
                      </div>

                      <div className="text-neutral-500 text-center font-sans tracking-widest text-xs">
                        ------------------------------------------------
                      </div>

                      <div className="text-yellow-300 text-center">
                        {config.kickMessageInstructions.replace(/&[0-9a-fk-or]/gi, '')}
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
                        {config.kickMessageFooter.replace(/&[0-9a-fk-or]/gi, '')}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                      <button
                        onClick={handleQuickWhitelist}
                        className="w-full sm:w-auto px-5 py-2.5 bg-[#3c7a3c] hover:bg-[#489448] text-white text-xs font-bold rounded border border-[#2b582b] transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        <span>Whitelist &amp; Rejoin</span>
                      </button>

                      <button
                        onClick={onNavigateToDiscord}
                        className="w-full sm:w-auto px-5 py-2.5 bg-[#404e5c] hover:bg-[#4e5f70] text-white text-xs font-bold rounded border border-[#2d3740] transition-colors cursor-pointer"
                      >
                        Open Discord Verification
                      </button>

                      <button
                        onClick={() => setConnectionState('idle')}
                        className="w-full sm:w-auto px-5 py-2.5 bg-[#2d2d2d] hover:bg-[#383838] text-neutral-300 text-xs font-bold rounded border border-[#1f1f1f] transition-colors cursor-pointer"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}

                {connectionState === 'connected' && (
                  <div className="w-full max-w-lg space-y-6 py-6">
                    <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-xl font-bold text-white tracking-wide">
                        Connected to Paper 26.2!
                      </h3>
                      <p className="text-xs text-emerald-400 font-mono">
                        Player '{testPlayer}' verified in whitelist.json &amp; allowed into world
                      </p>
                    </div>

                    <div className="bg-black/60 border border-emerald-500/30 rounded-xl p-4 text-left font-mono text-xs space-y-2">
                      <div className="flex items-center justify-between text-neutral-300">
                        <span>Server Software:</span>
                        <span className="text-emerald-400 font-bold">Paper 26.2 (Java 25)</span>
                      </div>
                      <div className="flex items-center justify-between text-neutral-300">
                        <span>Whitelist Storage:</span>
                        <span className="text-cyan-300">plugins/SyncWhitelist/whitelist.json</span>
                      </div>
                      <div className="flex items-center justify-between text-neutral-300">
                        <span>Pre-Login Hook:</span>
                        <span className="text-emerald-400">AsyncPlayerPreLoginEvent</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-center pt-2">
                      <button
                        onClick={() => setConnectionState('idle')}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Disconnect / Test Another Player
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="bg-[#101114] border border-white/10 rounded-2xl p-4 font-mono text-xs text-neutral-300 space-y-1 h-[440px] overflow-y-auto scrollbar-thin">
              <div className="text-neutral-500 border-b border-white/10 pb-2 mb-2 flex items-center justify-between">
                <span>Paper 26.2 SyncWhitelist Console</span>
                <span className="text-[11px] text-blue-400">LIVE LOGS</span>
              </div>
              {simLogs.map((log, idx) => {
                const isError = log.includes('DENIED') || log.includes('disallow');
                const isSuccess = log.includes('MATCH FOUND') || log.includes('allow()') || log.includes('joined');
                return (
                  <div
                    key={idx}
                    className={`py-0.5 leading-relaxed ${
                      isError
                        ? 'text-red-400 font-semibold'
                        : isSuccess
                        ? 'text-emerald-400 font-semibold'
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
