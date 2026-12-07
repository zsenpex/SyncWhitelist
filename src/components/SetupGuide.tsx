import React, { useState } from 'react';
import { AppConfig } from '../types';
import {
  Terminal,
  ExternalLink,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Download,
  Server,
  Shield
} from 'lucide-react';

interface SetupGuideProps {
  config: AppConfig;
}

export const SetupGuide: React.FC<SetupGuideProps> = ({ config }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [edition, setEdition] = useState<'paper' | 'velocity'>('paper');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    step1: true,
    step2: true,
    step3: true,
  });

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const inviteUrl = config.discordInvite || 'https://discord.gg/zscraft';

  return (
    <div className="space-y-6">
      {/* Introduction Header + Edition Selector */}
      <div className="bg-gradient-to-r from-blue-950/40 via-[#18191c] to-emerald-950/30 rounded-2xl border border-blue-500/20 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white flex items-center space-x-2.5">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <span>SyncWhitelist 3-Step Setup Guide (By ZSENPEX)</span>
          </h3>
          <p className="text-xs text-neutral-300 leading-relaxed max-w-2xl">
            Works identically on <strong>Paper 26.2 (Standalone)</strong> and <strong>Velocity Proxy</strong>. Select your server platform below for exact drop-in installation steps.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-black/40 p-1.5 rounded-xl border border-white/10 shrink-0">
          <button
            onClick={() => setEdition('paper')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
              edition === 'paper'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            <span>Paper 26.2</span>
          </button>
          <button
            onClick={() => setEdition('velocity')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
              edition === 'velocity'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Velocity Proxy</span>
          </button>
        </div>
      </div>

      {/* STEP 1: Discord Developer Portal */}
      <div className="bg-[#18191c] rounded-2xl border border-white/5 overflow-hidden shadow-lg transition-all">
        <button
          onClick={() => toggleSection('step1')}
          className="w-full p-5 flex items-center justify-between text-left hover:bg-white/[0.02] cursor-pointer"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-8 h-8 rounded-xl bg-[#5865F2]/20 border border-[#5865F2]/40 text-[#5865F2] flex items-center justify-center font-bold text-sm">
              1
            </div>
            <div>
              <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Create Discord Application &amp; Bot Token</span>
                <span className="text-[10px] bg-[#5865F2]/20 text-[#5865F2] px-2 py-0.5 rounded-full font-mono">
                  discord.com/developers
                </span>
              </h4>
              <p className="text-xs text-neutral-400">
                Generate the bot token and enable Server Members Intent.
              </p>
            </div>
          </div>
          {openSections.step1 ? <ChevronUp className="w-4 h-4 text-neutral-400" /> : <ChevronDown className="w-4 h-4 text-neutral-400" />}
        </button>

        {openSections.step1 && (
          <div className="p-5 pt-0 border-t border-white/5 space-y-4 text-xs text-neutral-300">
            <ol className="list-decimal list-inside space-y-2.5 leading-relaxed pl-1">
              <li>
                Visit the{' '}
                <a
                  href="https://discord.com/developers/applications"
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-400 underline font-semibold inline-flex items-center space-x-1"
                >
                  <span>Discord Developer Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>{' '}
                and click <strong>New Application</strong>.
              </li>
              <li>
                Navigate to the <strong>Bot</strong> tab:
                <ul className="list-disc list-inside pl-4 mt-1 space-y-1 text-neutral-400">
                  <li>Click <strong>Reset Token</strong> and copy your new Discord Bot Token.</li>
                  <li>
                    Enable <strong className="text-emerald-400">Server Members Intent</strong> under Privileged Gateway Intents.
                  </li>
                </ul>
              </li>
              <li>
                Navigate to <strong>OAuth2 &rarr; URL Generator</strong>:
                <ul className="list-disc list-inside pl-4 mt-1 space-y-1 text-neutral-400">
                  <li>Scopes: select <code>bot</code> and <code>applications.commands</code>.</li>
                  <li>Bot Permissions: select <code>Send Messages</code>, <code>Embed Links</code>, and <code>Manage Roles</code>.</li>
                  <li>Invite the bot to your Discord server!</li>
                </ul>
              </li>
            </ol>
          </div>
        )}
      </div>

      {/* STEP 2: Install JAR */}
      <div className="bg-[#18191c] rounded-2xl border border-white/5 overflow-hidden shadow-lg transition-all">
        <button
          onClick={() => toggleSection('step2')}
          className="w-full p-5 flex items-center justify-between text-left hover:bg-white/[0.02] cursor-pointer"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold text-sm">
              2
            </div>
            <div>
              <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>
                  {edition === 'paper'
                    ? 'Install SyncWhitelist-Paper-26.2.jar on Paper 26.2'
                    : 'Install SyncWhitelist.jar on Velocity Proxy'}
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-mono">
                  {edition === 'paper' ? 'paper/plugins/' : 'velocity/plugins/'}
                </span>
              </h4>
              <p className="text-xs text-neutral-400">
                Drop the compiled JAR into your plugins folder and configure config.yml.
              </p>
            </div>
          </div>
          {openSections.step2 ? <ChevronUp className="w-4 h-4 text-neutral-400" /> : <ChevronDown className="w-4 h-4 text-neutral-400" />}
        </button>

        {openSections.step2 && (
          <div className="p-5 pt-0 border-t border-white/5 space-y-4 text-xs text-neutral-300">
            <div className="space-y-2">
              <p>
                1. Download{' '}
                <strong>{edition === 'paper' ? 'SyncWhitelist-Paper-26.2.jar' : 'SyncWhitelist.jar'}</strong> and place it into{' '}
                <code>{edition === 'paper' ? 'paper/plugins/' : 'velocity/plugins/'}</code>:
              </p>
              <div className="bg-[#101114] p-3 rounded-xl border border-white/5 font-mono flex items-center justify-between">
                <span>
                  {edition === 'paper'
                    ? 'paper/plugins/SyncWhitelist-Paper-26.2.jar'
                    : 'velocity/plugins/SyncWhitelist.jar'}
                </span>
                <a
                  href={edition === 'paper' ? '/downloads/SyncWhitelist-Paper-26.2.jar' : '/downloads/SyncWhitelist.jar'}
                  download={edition === 'paper' ? 'SyncWhitelist-Paper-26.2.jar' : 'SyncWhitelist.jar'}
                  className="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center space-x-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .JAR</span>
                </a>
              </div>
              {edition === 'paper' && (
                <p className="text-[11px] text-blue-300">
                  Requires Paper 26.2 (Java 25). Do not put any duplicate version of this JAR in the same plugins folder.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <p>
                2. Start the server once to generate{' '}
                <code>{edition === 'paper' ? 'plugins/SyncWhitelist/config.yml' : 'plugins/zscraft/config.yml'}</code>, then set your Discord credentials:
              </p>
              <div className="bg-[#101114] p-3.5 rounded-xl border border-white/5 font-mono text-[11px] space-y-1.5 text-neutral-300">
                <div className="text-emerald-400 font-bold">
                  # {edition === 'paper' ? 'plugins/SyncWhitelist/config.yml' : 'plugins/zscraft/config.yml'}
                </div>
                <div>discord:</div>
                <div className="pl-4">token: <span className="text-amber-300">"{config.botToken || 'PASTE_YOUR_BOT_TOKEN'}"</span></div>
                <div className="pl-4">guild-id: <span className="text-white">"{config.guildId}"</span></div>
                <div className="pl-4">panel-channel-id: <span className="text-white">"{config.panelChannelId}"</span></div>
                <div className="pl-4">invite-url: <span className="text-cyan-300">"{inviteUrl}"</span></div>
                <div>gateway:</div>
                <div className="pl-4">enabled: <span className="text-emerald-400">true</span></div>
              </div>
            </div>

            <p>
              3. Restart the server. Unwhitelisted players will immediately see the Discord kick screen, and your Discord panel will auto-post to <code>panel-channel-id</code>!
            </p>
          </div>
        )}
      </div>

      {/* STEP 3: Auto-Send Panel & Slash Commands */}
      <div className="bg-[#18191c] rounded-2xl border border-white/5 overflow-hidden shadow-lg transition-all">
        <button
          onClick={() => toggleSection('step3')}
          className="w-full p-5 flex items-center justify-between text-left hover:bg-white/[0.02] cursor-pointer"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-400 flex items-center justify-center font-bold text-sm">
              3
            </div>
            <div>
              <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Auto-Panel on Restart &amp; /sendpanel</span>
                <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full font-mono">
                  #whitelist
                </span>
              </h4>
              <p className="text-xs text-neutral-400">
                Automatically sends on restart, or deploy manually anytime with /sendpanel.
              </p>
            </div>
          </div>
          {openSections.step3 ? <ChevronUp className="w-4 h-4 text-neutral-400" /> : <ChevronDown className="w-4 h-4 text-neutral-400" />}
        </button>

        {openSections.step3 && (
          <div className="p-5 pt-0 border-t border-white/5 space-y-3 text-xs text-neutral-300">
            <p>
              Whenever <code>discord.panel-channel-id</code> is configured, the bot automatically posts the verification embed on every server startup. You can also run:
            </p>
            <div className="bg-[#101114] p-3 rounded-xl border border-white/5 font-mono text-cyan-300 flex items-center justify-between">
              <span>/sendpanel</span>
              <button
                onClick={() => copyToClipboard('/sendpanel', 'sendpanelCmd')}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white flex items-center space-x-1 cursor-pointer"
              >
                {copiedKey === 'sendpanelCmd' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy</span>
              </button>
            </div>
            <p className="text-neutral-400">
              Players click <strong>"📝 Whitelist Account"</strong> or run <code>/whitelist</code>, enter their Minecraft username and edition (Java or Bedrock), and are instantly written to <code>whitelist.json</code>!
            </p>
          </div>
        )}
      </div>

      {/* In-Game Commands Cheat Sheet */}
      <div className="bg-[#18191c] p-5 rounded-2xl border border-white/5 space-y-3">
        <h4 className="text-sm font-bold text-white flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span>In-Game &amp; Console Commands (Paper 26.2 &amp; Velocity)</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
          <div className="p-3 rounded-xl bg-[#101114] border border-white/5 space-y-1">
            <div className="text-emerald-400 font-bold">/syncwhitelist whitelist add &lt;player&gt; [JAVA|BEDROCK]</div>
            <div className="text-neutral-400 text-[11px]">Directly add a player to whitelist.json (aliases: /zscraft, /swl)</div>
          </div>
          <div className="p-3 rounded-xl bg-[#101114] border border-white/5 space-y-1">
            <div className="text-red-400 font-bold">/syncwhitelist whitelist remove &lt;player&gt;</div>
            <div className="text-neutral-400 text-[11px]">Remove a player from whitelist.json</div>
          </div>
          <div className="p-3 rounded-xl bg-[#101114] border border-white/5 space-y-1">
            <div className="text-cyan-400 font-bold">/syncwhitelist whitelist check &lt;player&gt;</div>
            <div className="text-neutral-400 text-[11px]">Check if a username is currently allowed</div>
          </div>
          <div className="p-3 rounded-xl bg-[#101114] border border-white/5 space-y-1">
            <div className="text-amber-400 font-bold">/syncwhitelist reload</div>
            <div className="text-neutral-400 text-[11px]">Hot-reload config.yml &amp; whitelist.json without restarting</div>
          </div>
        </div>
      </div>
    </div>
  );
};
