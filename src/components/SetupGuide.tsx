import React, { useState } from 'react';
import { AppConfig } from '../types';
import {
  Terminal,
  ExternalLink,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Server
} from 'lucide-react';

interface SetupGuideProps {
  config: AppConfig;
}

export const SetupGuide: React.FC<SetupGuideProps> = ({ config }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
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
      {/* Introduction Header */}
      <div className="bg-[#18191c] rounded-2xl border border-blue-500/30 p-6 space-y-2">
        <div className="text-xs text-neutral-400">Paper 26.2 · Java 25 · Maker: ZSENPEX</div>
        <h3 className="text-xl font-bold text-white flex items-center space-x-2.5">
          <Server className="w-5 h-5 text-blue-400" />
          <span>Paper 26.2 3-Step Setup Guide</span>
        </h3>
        <p className="text-xs text-neutral-300 leading-relaxed max-w-2xl">
          Install <strong>SyncWhitelist</strong> directly on your Paper 26.2 server. Unwhitelisted players are blocked at pre-login with your Discord invite kick screen, and your Discord panel auto-posts on every server restart.
        </p>
      </div>

      {/* STEP 1: Discord Developer Portal */}
      <div className="bg-[#18191c] rounded-2xl border border-white/10 overflow-hidden">
        <button
          onClick={() => toggleSection('step1')}
          className="w-full p-5 flex items-center justify-between text-left hover:bg-white/[0.02] cursor-pointer"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-8 h-8 rounded-lg bg-[#5865F2]/20 border border-[#5865F2]/40 text-[#5865F2] flex items-center justify-center font-bold text-sm">
              1
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Create Discord Application &amp; Bot Token
              </h4>
              <p className="text-xs text-neutral-400">
                discord.com/developers · Generate the bot token and enable Server Members Intent.
              </p>
            </div>
          </div>
          {openSections.step1 ? <ChevronUp className="w-4 h-4 text-neutral-400" /> : <ChevronDown className="w-4 h-4 text-neutral-400" />}
        </button>

        {openSections.step1 && (
          <div className="p-5 pt-4 border-t border-white/10 space-y-4 text-xs text-neutral-300">
            <ol className="list-decimal list-inside space-y-2.5 leading-relaxed pl-1">
              <li>
                Visit the{' '}
                <a
                  href="https://discord.com/developers/applications"
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-400 underline font-semibold inline-flex items-center space-x-1"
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
                  <li>Invite the bot to your Discord server.</li>
                </ul>
              </li>
            </ol>
          </div>
        )}
      </div>

      {/* STEP 2: Install JAR on Paper 26.2 */}
      <div className="bg-[#18191c] rounded-2xl border border-white/10 overflow-hidden">
        <button
          onClick={() => toggleSection('step2')}
          className="w-full p-5 flex items-center justify-between text-left hover:bg-white/[0.02] cursor-pointer"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold text-sm">
              2
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Install SyncWhitelist-Paper-26.2.jar on Paper 26.2
              </h4>
              <p className="text-xs text-neutral-400">
                paper/plugins/ · Drop the compiled JAR into your plugins folder and configure config.yml.
              </p>
            </div>
          </div>
          {openSections.step2 ? <ChevronUp className="w-4 h-4 text-neutral-400" /> : <ChevronDown className="w-4 h-4 text-neutral-400" />}
        </button>

        {openSections.step2 && (
          <div className="p-5 pt-4 border-t border-white/10 space-y-4 text-xs text-neutral-300">
            <div className="space-y-2">
              <p>
                1. Download <strong>SyncWhitelist-Paper-26.2.jar</strong> and place it into <code>paper/plugins/</code>:
              </p>
              <div className="bg-[#101114] p-3 rounded-xl border border-white/10 font-mono flex items-center justify-between gap-2">
                <span className="truncate">paper/plugins/SyncWhitelist-Paper-26.2.jar</span>
                <a
                  href="/downloads/SyncWhitelist-Paper-26.2.jar"
                  download="SyncWhitelist-Paper-26.2.jar"
                  className="px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-black font-bold text-xs flex items-center space-x-1.5 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .JAR</span>
                </a>
              </div>
              <p className="text-[11px] text-blue-300">
                Requires Paper 26.2 (Java 25). Keep only one SyncWhitelist JAR inside your <code>plugins/</code> directory.
              </p>
            </div>

            <div className="space-y-2">
              <p>
                2. Start Paper once to generate <code>plugins/SyncWhitelist/config.yml</code>, then set your Discord credentials:
              </p>
              <div className="bg-[#101114] p-3.5 rounded-xl border border-white/10 font-mono text-[11px] space-y-1 text-neutral-300">
                <div className="text-blue-400 font-bold"># plugins/SyncWhitelist/config.yml</div>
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
              3. Restart Paper 26.2. Unwhitelisted players will immediately see the Discord kick screen, and your Discord panel will auto-post to <code>panel-channel-id</code>.
            </p>
          </div>
        )}
      </div>

      {/* STEP 3: Auto-Send Panel & Slash Commands */}
      <div className="bg-[#18191c] rounded-2xl border border-white/10 overflow-hidden">
        <button
          onClick={() => toggleSection('step3')}
          className="w-full p-5 flex items-center justify-between text-left hover:bg-white/[0.02] cursor-pointer"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-500/40 text-purple-400 flex items-center justify-center font-bold text-sm">
              3
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Auto-Panel on Restart &amp; /sendpanel
              </h4>
              <p className="text-xs text-neutral-400">
                Automatically sends on Paper startup, or deploy manually anytime with /sendpanel.
              </p>
            </div>
          </div>
          {openSections.step3 ? <ChevronUp className="w-4 h-4 text-neutral-400" /> : <ChevronDown className="w-4 h-4 text-neutral-400" />}
        </button>

        {openSections.step3 && (
          <div className="p-5 pt-4 border-t border-white/10 space-y-3 text-xs text-neutral-300">
            <p>
              Whenever <code>discord.panel-channel-id</code> is configured, the bot automatically posts the verification embed on every Paper server startup. You can also run:
            </p>
            <div className="bg-[#101114] p-3 rounded-xl border border-white/10 font-mono text-cyan-300 flex items-center justify-between">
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
              Players click <strong>"📝 Whitelist Account"</strong> or run <code>/whitelist</code>, enter their Minecraft username and edition (Java or Bedrock), and are instantly written to <code>plugins/SyncWhitelist/whitelist.json</code>.
            </p>
          </div>
        )}
      </div>

      {/* In-Game Commands Cheat Sheet */}
      <div className="bg-[#18191c] p-5 rounded-2xl border border-white/10 space-y-3">
        <h4 className="text-sm font-bold text-white flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-blue-400" />
          <span>Paper 26.2 In-Game &amp; Console Commands</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs font-mono">
          <div className="p-3 rounded-xl bg-[#101114] border border-white/10 space-y-1">
            <div className="text-emerald-400 font-bold">/syncwhitelist whitelist add &lt;player&gt; [JAVA|BEDROCK]</div>
            <div className="text-neutral-400 text-[11px] font-sans">Directly add a player to whitelist.json (aliases: /zscraft, /swl)</div>
          </div>
          <div className="p-3 rounded-xl bg-[#101114] border border-white/10 space-y-1">
            <div className="text-red-400 font-bold">/syncwhitelist whitelist remove &lt;player&gt;</div>
            <div className="text-neutral-400 text-[11px] font-sans">Remove a player from whitelist.json</div>
          </div>
          <div className="p-3 rounded-xl bg-[#101114] border border-white/10 space-y-1">
            <div className="text-cyan-400 font-bold">/syncwhitelist whitelist check &lt;player&gt;</div>
            <div className="text-neutral-400 text-[11px] font-sans">Check if a username is currently allowed</div>
          </div>
          <div className="p-3 rounded-xl bg-[#101114] border border-white/10 space-y-1">
            <div className="text-amber-400 font-bold">/syncwhitelist reload</div>
            <div className="text-neutral-400 text-[11px] font-sans">Hot-reload config.yml &amp; whitelist.json without restarting</div>
          </div>
        </div>
      </div>
    </div>
  );
};
