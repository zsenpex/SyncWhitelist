import React from 'react';
import { BackendServer, AppConfig } from '../types';
import {
  Layers,
  ArrowRight,
  ShieldCheck,
  Globe
} from 'lucide-react';

interface NetworkTopologyProps {
  config: AppConfig;
  servers: BackendServer[];
  onToggleServer: (id: string) => void;
  onSimulatePlayerJoin: (username: string) => void;
  logs: string[];
}

export const NetworkTopology: React.FC<NetworkTopologyProps> = ({
  servers,
  onToggleServer,
  logs,
}) => {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#18191c] p-5 rounded-2xl border border-blue-500/30">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-neutral-400">Paper 26.2 · Pre-Login Whitelist Monitor</div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <Layers className="w-5 h-5 text-blue-400" />
              <span>Paper 26.2 Server Nodes &amp; Real-Time Ping</span>
            </h2>
            <p className="text-xs text-neutral-300 max-w-3xl leading-relaxed">
              <strong>SyncWhitelist</strong> runs directly inside each Paper 26.2 server, inspecting <code>AsyncPlayerPreLoginEvent</code> before a player ever enters the world and monitoring real-time node connectivity ping.
            </p>
          </div>

          <div className="text-xs font-mono text-emerald-400 tabular-nums shrink-0">
            Online Nodes: {servers.filter((s) => s.online).length}/{servers.length}
          </div>
        </div>
      </div>

      {/* Topology Diagram Visual */}
      <div className="bg-[#18191c] p-6 rounded-2xl border border-white/10 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Globe className="w-4 h-4 text-blue-400" />
            <span>Paper 26.2 Pre-Login Authentication Flow</span>
          </h3>
          <span className="text-[11px] text-neutral-400 font-mono">
            Pre-Login Gatekeeper &rarr; Paper 26.2 World
          </span>
        </div>

        {/* Visual Flow Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Step 1: Connecting Players */}
          <div className="md:col-span-3 bg-[#121316] p-4 rounded-xl border border-white/10 space-y-3">
            <div className="text-xs font-bold text-neutral-300 flex items-center justify-between">
              <span>Incoming Players</span>
              <span className="text-[11px] text-neutral-500">Step 1</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-red-950/30 border border-red-500/30 text-red-300 flex items-center justify-between">
                <span className="font-mono">Unwhitelisted</span>
                <span className="text-[10px] font-bold text-red-400">Kicked</span>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 flex items-center justify-between">
                <span className="font-mono">Whitelisted</span>
                <span className="text-[10px] font-bold text-emerald-400">Allowed</span>
              </div>
            </div>
            <div className="text-[11px] text-neutral-400 leading-tight">
              Connect to <code className="text-neutral-300">play.zscraft.net:25565</code>
            </div>
          </div>

          {/* Flow Arrow */}
          <div className="md:col-span-1 hidden md:flex justify-center text-neutral-500">
            <ArrowRight className="w-5 h-5 text-blue-400" />
          </div>

          {/* Step 2: SyncWhitelist Paper Plugin */}
          <div className="md:col-span-4 bg-[#141a27] p-4 rounded-xl border border-blue-500/40 space-y-3">
            <div className="text-xs font-bold text-blue-300 flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>SyncWhitelist Paper 26.2</span>
            </div>
            <div className="space-y-1.5 text-xs font-mono text-neutral-300 bg-black/40 p-2.5 rounded-lg border border-white/5">
              <div className="flex justify-between">
                <span className="text-neutral-400">Event Hook:</span>
                <span className="text-white">AsyncPlayerPreLoginEvent</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Database:</span>
                <span className="text-emerald-400">whitelist.json</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Discord Bot:</span>
                <span className="text-[#8b98ff]">JDA 5.2.1 (Auto-Panel)</span>
              </div>
            </div>
            <div className="text-[11px] text-neutral-300 leading-snug">
              Intercepts login before spawn. Unwhitelisted players receive the Discord invite kick screen.
            </div>
          </div>

          {/* Flow Arrow */}
          <div className="md:col-span-1 hidden md:flex justify-center text-neutral-500">
            <ArrowRight className="w-5 h-5 text-emerald-400" />
          </div>

          {/* Step 3: Paper 26.2 Server Nodes with Live Latency Ping */}
          <div className="md:col-span-3 bg-[#121316] p-4 rounded-xl border border-white/10 space-y-3">
            <div className="text-xs font-bold text-neutral-300 flex items-center justify-between">
              <span>Paper 26.2 Nodes</span>
              <span className="text-[11px] text-blue-300 font-mono">Ping</span>
            </div>
            <div className="space-y-1.5 text-xs">
              {servers.map((s) => (
                <div
                  key={s.id}
                  className={`p-2 rounded-lg border flex items-center justify-between ${
                    s.online ? 'bg-black/30 border-white/10 text-white' : 'bg-red-950/20 border-red-500/20 text-neutral-400'
                  }`}
                >
                  <span className="font-medium truncate mr-2">{s.name}</span>
                  <span className={`text-[11px] font-mono tabular-nums shrink-0 ${
                    !s.online
                      ? 'text-red-400'
                      : s.latencyMs < 20
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}>
                    {s.online ? `${s.latencyMs}ms` : 'OFFLINE'}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-[10px] text-neutral-400">
              Only whitelisted players enter the world.
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Server Nodes Health Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {servers.map((server) => (
          <div
            key={server.id}
            className="bg-[#18191c] rounded-2xl border border-white/10 p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="text-[11px] text-neutral-400 font-mono">{server.type}</div>
                <h4 className="text-sm font-bold text-white">{server.name}</h4>
                <p className="text-xs text-neutral-400">{server.description}</p>
              </div>
              <span className={`text-xs font-mono font-bold tabular-nums shrink-0 ${
                server.online ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {server.online ? `${server.latencyMs} ms` : 'Offline'}
              </span>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#101114] p-3 rounded-xl border border-white/10 tabular-nums">
              <div>
                <span className="text-neutral-500 block text-[10px]">SERVER PORT</span>
                <span className="text-white font-bold">{server.port}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">PING LATENCY</span>
                <span className={`font-bold ${server.online ? 'text-emerald-400' : 'text-red-400'}`}>
                  {server.online ? `${server.latencyMs} ms` : 'Timeout'}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">PLUGIN</span>
                <span className="text-blue-400 font-bold">SyncWhitelist</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">HEALTH</span>
                <span className={server.online ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                  {server.online ? 'Healthy' : 'Stopped'}
                </span>
              </div>
            </div>

            {/* Toggle Status Button */}
            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => onToggleServer(server.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  server.online
                    ? 'bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20'
                    : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20'
                }`}
              >
                {server.online ? 'Simulate Server Stop' : 'Start Server'}
              </button>

              <span className="text-[11px] text-neutral-400 font-mono">
                {server.online ? 'Protected' : 'Offline'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Real-time Audit Logs */}
      <div className="bg-[#18191c] p-5 rounded-2xl border border-white/10 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-white">Paper 26.2 Connection &amp; Whitelist Log</span>
          <span className="text-neutral-400 font-mono">Live connection events</span>
        </div>

        <div className="bg-[#101114] rounded-xl p-3.5 font-mono text-xs text-neutral-300 space-y-1 max-h-56 overflow-y-auto scrollbar-thin border border-white/10">
          {logs.slice(-15).map((l, i) => (
            <div
              key={i}
              className={`leading-relaxed ${
                l.includes('BLOCKED') || l.includes('AUTH_FAIL')
                  ? 'text-red-400'
                  : l.includes('ALLOWED') || l.includes('Whitelisted')
                  ? 'text-emerald-400'
                  : 'text-neutral-300'
              }`}
            >
              {l}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
