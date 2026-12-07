import React, { useState } from 'react';
import { AppConfig, WhitelistEntry, BackendServer } from './types';
import { Header, AppTab } from './components/Header';
import { MinecraftKickSimulator } from './components/MinecraftKickSimulator';
import { DiscordSimulator } from './components/DiscordSimulator';
import { NetworkTopology } from './components/NetworkTopology';
import { ConfigGenerator } from './components/ConfigGenerator';
import { CodeViewer } from './components/CodeViewer';
import { SetupGuide } from './components/SetupGuide';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('kick-sim');

  const [config, setConfig] = useState<AppConfig>({
    botToken: '',
    guildId: '109283746591029384',
    panelChannelId: '109283746591029385',
    adminLogChannelId: '109283746591029386',
    discordInvite: 'https://discord.gg/zscraft',
    kickMessageTitle: '&c&l[ ZS CRAFT NETWORK ]',
    kickMessageSubtitle: '&fYou are not whitelisted on this server!',
    kickMessageInstructions: '&eJoin our Discord server to whitelist yourself:',
    kickMessageFooter: '&aGo to &f#whitelist &aand click &f[Request Whitelist]&a!',
    bedrockPrefix: '.',
    enableProxyGateway: true,
    floodgateMode: true,
    panelTitle: 'ZS CRAFT - Whitelist Verification',
    panelDescription: 'Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account.',
    roleToGiveOnWhitelist: '109283746591029387',
  });

  // Paper 26.2 server nodes monitored for real-time connectivity ping
  const [servers, setServers] = useState<BackendServer[]>([
    {
      id: 'lobby',
      name: 'Lobby (Hub)',
      type: 'Paper 26.2',
      port: 25565,
      online: true,
      latencyMs: 12,
      description: 'Default spawn & hub running SyncWhitelist-Paper-26.2.jar.',
    },
    {
      id: 'survival',
      name: 'Survival SMP',
      type: 'Paper 26.2',
      port: 25566,
      online: true,
      latencyMs: 18,
      description: 'Main SMP world with economy, land claims, and custom enchants.',
    },
    {
      id: 'minigames',
      name: 'Minigames (Bedwars)',
      type: 'Paper 26.2',
      port: 25567,
      online: true,
      latencyMs: 24,
      description: 'Fast-paced competitive arenas and party games.',
    },
  ]);

  // Real-time ping jitter
  React.useEffect(() => {
    const timer = setInterval(() => {
      setServers((prev) =>
        prev.map((s) => {
          if (!s.online) return { ...s, latencyMs: 0 };
          const base = s.id === 'lobby' ? 12 : s.id === 'survival' ? 18 : 22;
          const jitter = Math.floor(Math.random() * 5) - 2;
          return {
            ...s,
            latencyMs: Math.max(4, base + jitter),
          };
        })
      );
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  // Whitelist entries stored in Paper's plugins/SyncWhitelist/whitelist.json
  const [entries, setEntries] = useState<WhitelistEntry[]>([
    {
      id: 'init-1',
      username: 'Steve',
      platform: 'JAVA',
      discordId: '123891823901',
      discordTag: 'SteveAdmin#0001',
      timestamp: Date.now() - 3600000,
    },
    {
      id: 'init-2',
      username: '.AlexMobile',
      platform: 'BEDROCK',
      discordId: '891238912381',
      discordTag: 'AlexGamer#4912',
      timestamp: Date.now() - 1800000,
    },
  ]);

  const [logs, setLogs] = useState<string[]>([
    '[SyncWhitelist] Paper 26.2 initialized. Plugin Maker: ZSENPEX.',
    '[SyncWhitelist] AsyncPlayerPreLoginEvent bouncer active. Unwhitelisted players will be disconnected.',
    '[SyncWhitelist] Loaded 2 whitelisted players from plugins/SyncWhitelist/whitelist.json.',
    '[SyncWhitelist Bot] JDA 5.2.1 initialized. Slash commands registered in guild ' + config.guildId,
    '[SyncWhitelist Bot] Auto-dispatch: Whitelist verification panel automatically sent to #' + (config.panelChannelId || '109283746591029385') + ' on Paper startup!',
    '[Paper 26.2] Listening for Minecraft connections on 0.0.0.0:25565.',
  ]);

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev.slice(-100), msg]);
  };

  const handleAddWhitelist = (newEntry: WhitelistEntry) => {
    setEntries((prev) => [...prev, newEntry]);

    addLog(`[SyncWhitelist Bot] Registered whitelist for '${newEntry.username}' (${newEntry.platform}) by ${newEntry.discordTag}`);
    addLog(`[SyncWhitelist] Saved '${newEntry.username}' to plugins/SyncWhitelist/whitelist.json.`);
    addLog(`[Paper-PreLogin] Player '${newEntry.username}' is now allowed to join Paper 26.2!`);
  };

  const handleToggleServer = (id: string) => {
    setServers((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const nextState = !s.online;
          addLog(`[Paper-${s.id}] Server is now ${nextState ? 'ONLINE' : 'OFFLINE'}.`);
          return { ...s, online: nextState };
        }
        return s;
      })
    );
  };

  const handleSimulatePlayerJoin = (username: string) => {
    const isWhitelisted = entries.some((e) => e.username.toLowerCase() === username.toLowerCase());
    if (isWhitelisted) {
      addLog(`[Paper-PreLogin] ALLOWED: Player '${username}' verified in whitelist.json -> Joined Paper 26.2.`);
    } else {
      addLog(`[Paper-PreLogin] BLOCKED: Player '${username}' is not whitelisted. Showing Discord invite kick screen.`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0e11] text-white flex flex-col font-sans selection:bg-[#5865F2] selection:text-white">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        whitelistedCount={entries.length}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'kick-sim' && (
          <MinecraftKickSimulator
            config={config}
            entries={entries}
            onAddWhitelist={handleAddWhitelist}
            onNavigateToDiscord={() => setActiveTab('discord-sim')}
          />
        )}

        {activeTab === 'discord-sim' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#18191c] p-4 rounded-2xl border border-white/10">
              <div className="space-y-0.5">
                <h2 className="text-base font-bold text-white">
                  Interactive Discord Whitelist Panel Simulator
                </h2>
                <p className="text-xs text-neutral-400">
                  Click <strong>"📝 Whitelist Account"</strong> to test how players enter their username, pick Java/Bedrock, and get whitelisted on Paper 26.2.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('kick-sim')}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors flex items-center space-x-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Test Minecraft Kick Screen</span>
                <span>&rarr;</span>
              </button>
            </div>

            <DiscordSimulator
              config={config}
              entries={entries}
              onAddWhitelist={handleAddWhitelist}
              connectedServersCount={servers.filter((s) => s.online).length}
            />
          </div>
        )}

        {activeTab === 'network' && (
          <NetworkTopology
            config={config}
            servers={servers}
            onToggleServer={handleToggleServer}
            onSimulatePlayerJoin={handleSimulatePlayerJoin}
            logs={logs}
          />
        )}

        {activeTab === 'config' && (
          <ConfigGenerator config={config} onChangeConfig={setConfig} />
        )}

        {activeTab === 'code' && <CodeViewer config={config} />}

        {activeTab === 'guide' && <SetupGuide config={config} />}
      </main>

      <footer className="border-t border-white/10 bg-[#121316] py-6 px-4 text-xs text-neutral-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-white">SyncWhitelist</span>
            <span>·</span>
            <span>Paper 26.2 Discord Whitelist Plugin by ZSENPEX</span>
          </div>
          <div className="flex items-center space-x-3 text-neutral-400">
            <span>Paper 26.2 (Java 25)</span>
            <span>·</span>
            <span>JDA 5.2.1</span>
            <span>·</span>
            <span>Java &amp; Bedrock</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
