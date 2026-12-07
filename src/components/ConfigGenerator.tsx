import React, { useState } from 'react';
import { AppConfig } from '../types';
import {
  Copy,
  Check,
  Download,
  Settings2,
  Bot,
  Shield,
  FileCode,
  Palette
} from 'lucide-react';
import { getPaperFiles } from '../data/sourceCode';

interface ConfigGeneratorProps {
  config: AppConfig;
  onChangeConfig: (newConfig: AppConfig) => void;
}

export const ConfigGenerator: React.FC<ConfigGeneratorProps> = ({ config, onChangeConfig }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const paperFiles = getPaperFiles(config);
  const configYaml = paperFiles.find((f) => f.name === 'config.yml')?.content || '';

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inviteUrl = config.discordInvite || 'https://discord.gg/zscraft';

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-950/40 via-[#18191c] to-blue-950/30 border border-emerald-500/20 rounded-2xl p-6 shadow-xl space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                <Settings2 className="w-5 h-5" />
              </span>
              <h3 className="text-lg font-bold text-white">Shared Configuration Generator (Paper 26.2 &amp; Velocity)</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                100% Same config.yml
              </span>
            </div>
            <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
              Both the <strong>Paper 26.2</strong> and <strong>Velocity</strong> plugins use the exact same <code>config.yml</code> format. Configure your Discord Bot Token, Channel IDs, Auto-Panel settings, and 7-line Kick Screen below.
            </p>
          </div>

          <button
            onClick={() => downloadFile('config.yml', configYaml)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-extrabold text-xs flex items-center space-x-2 shadow-lg transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download config.yml</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Form Fields */}
        <div className="lg:col-span-6 space-y-5">
          {/* Section 1: Discord Credentials */}
          <div className="bg-[#18191c] p-5 rounded-2xl border border-white/5 space-y-4 shadow-md">
            <h4 className="text-sm font-bold text-white flex items-center space-x-2">
              <Bot className="w-4 h-4 text-[#5865F2]" />
              <span>Discord Bot Connection</span>
            </h4>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-neutral-300 font-medium">Discord Bot Token</label>
                <input
                  type="password"
                  value={config.botToken}
                  onChange={(e) => onChangeConfig({ ...config, botToken: e.target.value })}
                  placeholder="Paste bot token from Discord Developer Portal"
                  className="w-full bg-[#101114] border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Discord Server (Guild) ID</label>
                  <input
                    type="text"
                    value={config.guildId}
                    onChange={(e) => onChangeConfig({ ...config, guildId: e.target.value })}
                    placeholder="109283746591029384"
                    className="w-full bg-[#101114] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-neutral-300 font-medium">Whitelist Panel Channel ID</label>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Auto-sends on restart
                    </span>
                  </div>
                  <input
                    type="text"
                    value={config.panelChannelId}
                    onChange={(e) => onChangeConfig({ ...config, panelChannelId: e.target.value })}
                    placeholder="109283746591029385"
                    className="w-full bg-[#101114] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                  <p className="text-[11px] text-neutral-400">
                    Automatically posts the interactive verification button to this channel on every Paper 26.2 or Velocity restart.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Admin Audit Log Channel ID</label>
                  <input
                    type="text"
                    value={config.adminLogChannelId}
                    onChange={(e) => onChangeConfig({ ...config, adminLogChannelId: e.target.value })}
                    placeholder="109283746591029386"
                    className="w-full bg-[#101114] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Role ID to Give on Whitelist</label>
                  <input
                    type="text"
                    value={config.roleToGiveOnWhitelist || ''}
                    onChange={(e) => onChangeConfig({ ...config, roleToGiveOnWhitelist: e.target.value })}
                    placeholder="Optional (e.g. 109283746591029387)"
                    className="w-full bg-[#101114] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Gateway & Kick Screen Settings */}
          <div className="bg-[#18191c] p-5 rounded-2xl border border-white/5 space-y-4 shadow-md">
            <h4 className="text-sm font-bold text-white flex items-center space-x-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Gateway Bouncer &amp; Kick Screen Customization</span>
            </h4>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-neutral-300 font-medium flex items-center justify-between">
                  <span>Public Discord Invite URL (Displayed in Kick Message)</span>
                  <span className="text-[10px] text-emerald-400">Must be valid link</span>
                </label>
                <input
                  type="text"
                  value={config.discordInvite}
                  onChange={(e) => onChangeConfig({ ...config, discordInvite: e.target.value })}
                  placeholder="https://discord.gg/yourserver"
                  className="w-full bg-[#101114] border border-white/10 rounded-xl px-3.5 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 font-mono text-cyan-300"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-300 font-medium">Kick Screen Title (Line 1)</label>
                <input
                  type="text"
                  value={config.kickMessageTitle}
                  onChange={(e) => onChangeConfig({ ...config, kickMessageTitle: e.target.value })}
                  placeholder="&c&l[ ZS CRAFT NETWORK ]"
                  className="w-full bg-[#101114] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-300 font-medium">Kick Screen Subtitle (Line 2)</label>
                <input
                  type="text"
                  value={config.kickMessageSubtitle}
                  onChange={(e) => onChangeConfig({ ...config, kickMessageSubtitle: e.target.value })}
                  placeholder="&fYou are not whitelisted on this server!"
                  className="w-full bg-[#101114] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-300 font-medium">Kick Screen Call to Action (Line 4)</label>
                <input
                  type="text"
                  value={config.kickMessageInstructions}
                  onChange={(e) => onChangeConfig({ ...config, kickMessageInstructions: e.target.value })}
                  placeholder="&eJoin our Discord server to whitelist yourself:"
                  className="w-full bg-[#101114] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-300 font-medium">Kick Screen Instructions Footer (Line 7)</label>
                <input
                  type="text"
                  value={config.kickMessageFooter}
                  onChange={(e) => onChangeConfig({ ...config, kickMessageFooter: e.target.value })}
                  placeholder="&aGo to &f#whitelist &aand click &f[Request Whitelist]&a!"
                  className="w-full bg-[#101114] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Bedrock (Floodgate) Prefix</label>
                  <input
                    type="text"
                    value={config.bedrockPrefix}
                    onChange={(e) => onChangeConfig({ ...config, bedrockPrefix: e.target.value })}
                    placeholder="."
                    className="w-full bg-[#101114] border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-center"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Gateway Bouncer Active</label>
                  <div className="flex items-center h-9 px-3 bg-[#101114] rounded-xl border border-white/10">
                    <input
                      type="checkbox"
                      id="gatewayToggle"
                      checked={config.enableProxyGateway}
                      onChange={(e) => onChangeConfig({ ...config, enableProxyGateway: e.target.checked })}
                      className="w-4 h-4 text-emerald-500 rounded focus:ring-0 cursor-pointer"
                    />
                    <label htmlFor="gatewayToggle" className="ml-2 text-xs text-white font-medium cursor-pointer">
                      Enabled
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Live YAML & Live Kick Screen Preview */}
        <div className="lg:col-span-6 space-y-5">
          {/* Live Kick Screen Preview */}
          <div className="bg-[#18191c] p-5 rounded-2xl border border-white/5 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                <Palette className="w-4 h-4 text-amber-400" />
                <span>Live Minecraft Kick Screen Preview</span>
              </h4>
              <span className="text-[10px] text-neutral-400 font-mono">Rendered In-Game</span>
            </div>

            <div
              className="rounded-xl p-5 border-2 border-[#2b2b2b] text-center font-mono text-xs space-y-2 select-none shadow-inner"
              style={{
                backgroundColor: '#161616',
                backgroundImage: 'radial-gradient(#252525 15%, transparent 16%)',
                backgroundSize: '16px 16px',
              }}
            >
              <div className="text-red-400 font-bold text-sm">
                {config.kickMessageTitle.replace(/&[0-9a-fk-or]/gi, '')}
              </div>
              <div className="text-white">
                {config.kickMessageSubtitle.replace(/&[0-9a-fk-or]/gi, '')}
              </div>
              <div className="text-neutral-500 text-[10px]">
                ------------------------------------------------
              </div>
              <div className="text-yellow-300">
                {config.kickMessageInstructions.replace(/&[0-9a-fk-or]/gi, '')}
              </div>
              <div className="text-cyan-400 font-bold underline py-0.5">
                {inviteUrl}
              </div>
              <div className="text-neutral-500 text-[10px]">
                ------------------------------------------------
              </div>
              <div className="text-emerald-400">
                {config.kickMessageFooter.replace(/&[0-9a-fk-or]/gi, '')}
              </div>
            </div>
          </div>

          {/* Generated config.yml Code Box */}
          <div className="bg-[#18191c] p-5 rounded-2xl border border-white/5 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileCode className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white">plugins/SyncWhitelist/config.yml</span>
              </div>
              <button
                onClick={() => handleCopy(configYaml, 'configYaml')}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center space-x-1 transition-all cursor-pointer"
              >
                {copiedKey === 'configYaml' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy YAML</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-[#101114] border border-white/5 text-neutral-300 font-mono text-[11px] overflow-x-auto max-h-[320px] scrollbar-thin">
              <code>{configYaml}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
