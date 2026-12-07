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
        <div className="flex items-center justify-between gap-6 py-3">
          {/* Brand Logo & Title */}
          <div className="flex items-center space-x-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-black text-xs">
              ZS
            </div>
            <div>
              <div className="flex items-center space-x-2 text-sm">
                <h1 className="font-bold text-white tracking-tight whitespace-nowrap">SyncWhitelist</h1>
                <span className="text-neutral-500">·</span>
                <span className="text-xs text-blue-300 font-medium whitespace-nowrap">Paper 26.2 Plugin</span>
                <span className="text-neutral-500 hidden sm:inline">·</span>
                <span className="text-xs text-neutral-400 hidden sm:inline whitespace-nowrap">By ZSENPEX</span>
              </div>
              <p className="text-xs text-neutral-400">
                Paper 26.2 Discord Whitelist Bouncer · Auto-Panel on Restart
              </p>
            </div>
          </div>

          {/* Primary Action & Count */}
          <div className="flex items-center space-x-4 shrink-0">
            <span className="hidden md:inline text-xs text-neutral-400 tabular-nums whitespace-nowrap">
              Whitelisted: <strong className="text-emerald-400">{whitelistedCount}</strong>
            </span>

            <a
              href="/downloads/SyncWhitelist-Paper-26.2.jar"
              download="SyncWhitelist-Paper-26.2.jar"
              className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 text-black font-bold text-xs flex items-center space-x-1.5 transition-colors whitespace-nowrap shrink-0"
              title="Download compiled Paper 26.2 plugin JAR"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Paper 26.2 .JAR</span>
            </a>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-1 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => onSelectTab('kick-sim')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'kick-sim'
                ? 'bg-emerald-600 text-white'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Kick Screen Simulator</span>
          </button>

          <button
            onClick={() => onSelectTab('discord-sim')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'discord-sim'
                ? 'bg-[#5865F2] text-white'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Discord Panel</span>
          </button>

          <button
            onClick={() => onSelectTab('network')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'network'
                ? 'bg-blue-600 text-white'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Network className="w-4 h-4" />
            <span>Server &amp; Node Ping</span>
          </button>

          <button
            onClick={() => onSelectTab('config')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'config'
                ? 'bg-amber-600 text-white'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Settings2 className="w-4 h-4" />
            <span>Config &amp; Kick Message</span>
          </button>

          <button
            onClick={() => onSelectTab('code')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'code'
                ? 'bg-teal-600 text-white'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Plugin &amp; Code</span>
          </button>

          <button
            onClick={() => onSelectTab('guide')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'guide'
                ? 'bg-purple-600 text-white'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Picture Guide</span>
          </button>
        </div>
      </div>
    </header>
  );
};
