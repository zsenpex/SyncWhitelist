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
      {/* Top Banner with Architecture Explanation */}
      <div className="bg-gradient-to-r from-blue-950/40 via-[#18191c] to-emerald-950/30 p-5 rounded-2xl border border-blue-500/20 shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="p-1 rounded-lg bg-blue-500/20 text-blue-400">
                <Layers className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold text-white">Gateway Topology &amp; Node Ping Monitor</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Velocity &amp; Paper 26.2
              </span>
            </div>
            <p className="text-xs text-neutral-300 max-w-3xl leading-relaxed">
              Run <strong>SyncWhitelist.jar</strong> on a Velocity Proxy gateway, or run <strong>SyncWhitelist-Paper-26.2.jar</strong> directly on a standalone Paper 26.2 server. Both enforce Discord whitelisting before any player enters the world.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <div className="px-3 py-1.5 rounded-xl bg-black/40 border border-white/5 text-xs font-mono text-emerald-400 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Active Nodes: {servers.filter((s) => s.online).length}/{servers.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Topology Diagram Interactive Visual */}
      <div className="bg-[#18191c] p-6 rounded-2xl border border-white/5 space-y-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Globe className="w-4 h-4 text-emerald-400" />
            <span>Interactive Network Flow Diagram</span>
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
              <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-neutral-400">Step 1</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-red-950/30 border border-red-500/30 text-red-300 flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-400"></span>
                  <span className="font-mono">Unwhitelisted</span>
                </div>
                <span className="text-[10px] font-bold text-red-400">Bounced!</span>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span className="font-mono">Whitelisted</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-400">Allowed</span>
              </div>
            </div>
            <div className="text-[11px] text-neutral-400 leading-tight">
              Connect to <code>mc.zscraft.net:25565</code>
            </div>
          </div>

          {/* Flow Arrow */}
          <div className="md:col-span-1 hidden md:flex justify-center text-neutral-500">
            <ArrowRight className="w-6 h-6 animate-pulse text-emerald-400" />
          </div>

          {/* Step 2: SyncWhitelist Gateway Bouncer */}
          <div className="md:col-span-4 bg-gradient-to-b from-[#1a2233] to-[#141a27] p-4 rounded-xl border-2 border-blue-500/40 shadow-lg space-y-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-blue-600 text-[9px] font-extrabold px-2 py-0.5 rounded-bl text-white">
              VELOCITY OR PAPER 26.2
            </div>
            <div className="text-xs font-bold text-blue-300 flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>SyncWhitelist Bouncer</span>
            </div>
            <div className="space-y-1.5 text-xs font-mono text-neutral-300 bg-black/40 p-2.5 rounded-lg border border-white/5">
              <div className="flex justify-between">
                <span className="text-neutral-400">Events:</span>
                <span className="text-white">PreLogin / LoginEvent</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Database:</span>
                <span className="text-emerald-400">whitelist.json</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Discord Bot:</span>
                <span className="text-[#5865F2]">JDA 5.2.1 (Auto-Panel)</span>
              </div>
            </div>
            <div className="text-[11px] text-neutral-300 leading-snug">
              Checks whitelist before world join. Unwhitelisted players receive the Discord invite screen!
            </div>
          </div>

          {/* Flow Arrow */}
          <div className="md:col-span-1 hidden md:flex justify-center text-neutral-500">
            <ArrowRight className="w-6 h-6 animate-pulse text-blue-400" />
          </div>

          {/* Step 3: Paper 26.2 Server Nodes */}
          <div className="md:col-span-3 bg-[#121316] p-4 rounded-xl border border-white/10 space-y-3">
            <div className="text-xs font-bold text-neutral-300 flex items-center justify-between">
              <span>Paper 26.2 Nodes</span>
              <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-bold">Live Ping</span>
            </div>
            <div className="space-y-1.5 text-xs">
              {servers.map((s) => (
                <div
                  key={s.id}
                  className={`p-2 rounded-lg border flex items-center justify-between ${
                    s.online ? 'bg-black/30 border-white/5 text-white' : 'bg-red-950/20 border-red-500/20 text-neutral-400'
                  }`}
                >
                  <div className="flex items-center space-x-1.5">
                    <span className={`w-2 h-2 rounded-full ${s.online ? 'bg-emerald-400' : 'bg-neutral-600'}`}></span>
                    <span className="font-medium">{s.name}</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400">
                    {s.online ? `${s.latencyMs}ms` : 'OFFLINE'}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-[10px] text-neutral-400">
              Only whitelisted players reach here!
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Server Nodes Health Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {servers.map((server) => (
          <div
            key={server.id}
            className="bg-[#18191c] rounded-2xl border border-white/5 p-5 space-y-4 hover:border-white/15 transition-all shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-bold text-white">{server.name}</h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/5 text-neutral-300 border border-white/10">
                    {server.type}
                  </span>
                </div>
                <p className="text-xs text-neutral-400">{server.description}</p>
              </div>

              <div
                className={`w-3 h-3 rounded-full ${
                  server.online ? 'bg-emerald-400 shadow-md shadow-emerald-500/40 animate-pulse' : 'bg-neutral-600'
                }`}
              />
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#101114] p-3 rounded-xl border border-white/5">
              <div>
                <span className="text-neutral-500 block text-[10px]">INTERNAL PORT</span>
                <span className="text-white font-bold">{server.port}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">PING LATENCY</span>
                <span className={`font-bold ${server.online ? 'text-emerald-400' : 'text-red-400'}`}>
                  {server.online ? `${server.latencyMs} ms` : 'Timeout'}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">PROTECTION</span>
                <span className="text-blue-400 font-bold">SyncWhitelist</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">RUNTIME</span>
                <span className="text-emerald-400 font-bold">Paper 26.2</span>
              </div>
            </div>

            {/* Toggle Status Button */}
            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => onToggleServer(server.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  server.online
                    ? 'bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20'
                    : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20'
                }`}
              >
                {server.online ? 'Simulate Server Stop' : 'Start Server'}
              </button>

              <span className="text-[11px] text-neutral-400 font-mono">
                {server.online ? '● Protected' : '○ Offline'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Real-time Gateway Audit Logs */}
      <div className="bg-[#18191c] p-5 rounded-2xl border border-white/5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-white flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Gateway Audit &amp; Connection Log</span>
          </span>
          <span className="text-neutral-400 font-mono">Showing live connection events</span>
        </div>

        <div className="bg-[#101114] rounded-xl p-3.5 font-mono text-xs text-neutral-300 space-y-1 max-h-56 overflow-y-auto scrollbar-thin border border-white/5">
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
