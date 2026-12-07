import React from 'react';
import {
  Bot,
  Network,
  Settings2,
  Code2,
  BookOpen,
  Download,
  Gamepad2
} from 'lucide-react';

export type AppTab = 'kick-sim' | 'discord-sim' | 'network' | 'config' | 'code' | 'guide';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  whitelistedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  whitelistedCount,
}) => {
  return (
    <header className="border-b border-white/10 bg-[#121316]/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Brand Logo & Title */}
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-[#5865F2] flex items-center justify-center text-white shadow-lg shadow-emerald-950/40 p-2 font-black text-sm">
              ZS
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-base font-black text-white tracking-tight">SyncWhitelist</h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  By ZSENPEX
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/25 hidden sm:inline">
                  Paper 26.2 + Velocity
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Discord Whitelist Bouncer • Auto-Panel on Restart • Paper 26.2 &amp; Velocity
              </p>
            </div>
          </div>

          {/* Quick Action JAR Download Buttons & Whitelist Count */}
          <div className="flex items-center space-x-2.5">
            <a
              href="/downloads/SyncWhitelist-Paper-26.2.jar"
              download="SyncWhitelist-Paper-26.2.jar"
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-400 hover:to-cyan-300 text-black font-extrabold text-xs flex items-center space-x-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
              title="Download compiled Paper 26.2 plugin JAR"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Paper 26.2 .JAR</span>
            </a>

            <a
              href="/downloads/SyncWhitelist.jar"
              download="SyncWhitelist.jar"
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-extrabold text-xs flex items-center space-x-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
              title="Download compiled Velocity Gateway plugin JAR"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Velocity .JAR</span>
            </a>

            <div className="hidden lg:flex items-center space-x-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/5 text-xs">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-neutral-400">Whitelisted:</span>
              <span className="text-emerald-400 font-bold">{whitelistedCount}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-1 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => onSelectTab('kick-sim')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'kick-sim'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Minecraft Kick Screen Simulator</span>
          </button>

          <button
            onClick={() => onSelectTab('discord-sim')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'discord-sim'
                ? 'bg-[#5865F2] text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Discord Whitelist Panel</span>
          </button>

          <button
            onClick={() => onSelectTab('network')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'network'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Network className="w-4 h-4" />
            <span>Network &amp; Node Ping</span>
          </button>

          <button
            onClick={() => onSelectTab('config')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'config'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Settings2 className="w-4 h-4" />
            <span>Config &amp; Kick Message</span>
          </button>

          <button
            onClick={() => onSelectTab('code')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'code'
                ? 'bg-teal-600 text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Plugin &amp; Code (Paper 26.2 + Velocity)</span>
          </button>

          <button
            onClick={() => onSelectTab('guide')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'guide'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Setup Guide</span>
          </button>
        </div>
      </div>
    </header>
  );
};
