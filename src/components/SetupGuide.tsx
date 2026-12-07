import React, { useState, useEffect } from 'react';
import { AppConfig } from '../types';
import {
  Terminal,
  ExternalLink,
  Copy,
  Check,
  Download,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  CheckCircle2,
  Circle,
  Image as ImageIcon,
  LayoutGrid,
  ListOrdered,
} from 'lucide-react';

import discordBotImg from '../assets/images/setup_discord_bot_1796634340708.jpg';
import pluginsFolderImg from '../assets/images/setup_plugins_folder_1796634340150.jpg';
import configYamlImg from '../assets/images/setup_config_yaml_1796634340839.jpg';
import autoPanelImg from '../assets/images/setup_auto_panel_1796634341339.jpg';
import playerFlowImg from '../assets/images/setup_player_flow_1796634342083.jpg';

interface SetupGuideProps {
  config: AppConfig;
}

interface VisualStep {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  caption: string;
  bullets: string[];
}

export const SetupGuide: React.FC<SetupGuideProps> = ({ config }) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'guided' | 'gallery'>('guided');
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const inviteUrl = config.discordInvite || 'https://discord.gg/zscraft';

  const configSnippet = `# plugins/SyncWhitelist/config.yml
discord:
  token: "${config.botToken || 'PASTE_YOUR_DISCORD_BOT_TOKEN_HERE'}"
  guild-id: "${config.guildId}"
  panel-channel-id: "${config.panelChannelId}"
  admin-log-channel-id: "${config.adminLogChannelId}"
  invite-url: "${inviteUrl}"
  role-to-give: "${config.roleToGiveOnWhitelist}"
gateway:
  enabled: true
  bedrock-prefix: "${config.bedrockPrefix || '.'}"`;

  const steps: VisualStep[] = [
    {
      id: 'step-1',
      number: '01',
      title: 'Create Discord Bot & Enable Intents',
      subtitle: 'Discord Developer Portal · Bot Token & Permissions',
      image: discordBotImg,
      imageAlt: 'Discord Developer Portal Bot Token, Server Members Intent toggle, and OAuth2 permissions screen',
      caption: 'Copy your Bot Token, enable Server Members Intent, and invite the bot with bot + applications.commands scopes.',
      bullets: [
        'Open discord.com/developers/applications and click New Application.',
        'In the Bot tab, click Reset Token, copy it, and enable Server Members Intent.',
        'In OAuth2 URL Generator, select bot + applications.commands with Send Messages, Embed Links, and Manage Roles.',
      ],
    },
    {
      id: 'step-2',
      number: '02',
      title: 'Upload SyncWhitelist-Paper-26.2.jar',
      subtitle: 'paper/plugins/ · Paper 26.2 (Java 25)',
      image: pluginsFolderImg,
      imageAlt: 'Server file manager showing SyncWhitelist-Paper-26.2.jar placed inside the paper/plugins folder',
      caption: 'Drop SyncWhitelist-Paper-26.2.jar directly into your Paper 26.2 plugins directory.',
      bullets: [
        'Download SyncWhitelist-Paper-26.2.jar using the button below.',
        'Place the file inside paper/plugins/SyncWhitelist-Paper-26.2.jar.',
        'Keep only this single SyncWhitelist JAR in your plugins folder (Java 25 required).',
      ],
    },
    {
      id: 'step-3',
      number: '03',
      title: 'Configure plugins/SyncWhitelist/config.yml',
      subtitle: 'Server Startup · Discord IDs & Kick Screen',
      image: configYamlImg,
      imageAlt: 'Dark code editor displaying structured config.yml with discord token, guild-id, panel-channel-id, and gateway enabled',
      caption: 'Start Paper once to generate config.yml, paste your Discord credentials, and verify gateway.enabled is true.',
      bullets: [
        'Boot Paper 26.2 once so plugins/SyncWhitelist/config.yml is generated.',
        'Paste your bot token, guild-id, panel-channel-id, and invite-url.',
        'Run /syncwhitelist reload or restart Paper to apply your updated settings.',
      ],
    },
    {
      id: 'step-4',
      number: '04',
      title: 'Restart Paper & Auto-Post Verification Panel',
      subtitle: 'Automatic Startup Dispatch · /sendpanel Ready',
      image: autoPanelImg,
      imageAlt: 'Paper 26.2 startup console connecting to Discord channel showing the Whitelist Account button embed',
      caption: 'Whenever panel-channel-id is set, SyncWhitelist posts the interactive verification panel on every Paper restart.',
      bullets: [
        'On every Paper 26.2 restart, the bot automatically posts the panel to panel-channel-id.',
        'Admins can also re-post the panel manually at any time with /sendpanel in Discord.',
        'Players click Whitelist Account, enter their username, and pick Java or Bedrock.',
      ],
    },
    {
      id: 'step-5',
      number: '05',
      title: 'Pre-Login Bouncer & Verified Access',
      subtitle: 'AsyncPlayerPreLoginEvent · Instant Whitelist',
      image: playerFlowImg,
      imageAlt: 'Minecraft disconnect screen prompting Discord verification transitioning into verified Paper 26.2 server access',
      caption: 'Unwhitelisted players see your Discord invite kick screen; once verified in Discord, they join Paper 26.2 immediately.',
      bullets: [
        'Unwhitelisted accounts are stopped at pre-login before loading into the world.',
        'Once verified in Discord, the username is saved immediately to plugins/SyncWhitelist/whitelist.json.',
        'Bedrock players are automatically prefixed (e.g. .PlayerName) for Geyser/Floodgate compatibility.',
      ],
    },
  ];

  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const activeStep = steps[activeStepIndex];

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const toggleStepComplete = (stepId: string) => {
    setCompletedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev !== null ? (prev + 1) % steps.length : null));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev !== null ? (prev - 1 + steps.length) % steps.length : null));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, steps.length]);

  const renderStepImage = (step: VisualStep, index: number, className = '') => {
    const isFailed = failedImages[step.id];

    if (isFailed) {
      return (
        <div
          className={`w-full aspect-video bg-gradient-to-br from-[#181b24] via-[#12141b] to-[#0d0e11] flex flex-col items-center justify-center p-6 text-center border border-white/10 rounded-xl ${className}`}
        >
          <ImageIcon className="w-8 h-8 text-blue-400 mb-2" />
          <div className="text-sm font-semibold text-white">
            Step {step.number} · {step.title}
          </div>
          <p className="text-xs text-neutral-400 mt-1 max-w-md">{step.caption}</p>
        </div>
      );
    }

    return (
      <div className={`relative group overflow-hidden rounded-xl border border-white/10 bg-[#0d0e11] ${className}`}>
        <img
          src={step.image}
          alt={step.imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setFailedImages((prev) => ({ ...prev, [step.id]: true }))}
          className="w-full aspect-video object-cover block transition-transform duration-200 group-hover:scale-[1.01]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-blue-300 font-medium tabular-nums">
              Step {step.number} of 05
            </div>
            <p className="text-xs text-neutral-200 truncate">{step.caption}</p>
          </div>
          <button
            type="button"
            onClick={() => setLightboxIndex(index)}
            className="px-3 py-1.5 rounded-lg bg-black/70 hover:bg-black/90 border border-white/15 text-white text-xs font-medium flex items-center space-x-1.5 shrink-0 cursor-pointer transition-colors"
            title="Inspect full-size illustration"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Zoom</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Overview Bar */}
      <div className="bg-[#18191c] rounded-2xl border border-white/10 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="text-xs text-neutral-400 flex items-center space-x-2">
            <span>Paper 26.2</span>
            <span aria-hidden="true">·</span>
            <span>Java 25</span>
            <span aria-hidden="true">·</span>
            <span>Visual Setup Walkthrough</span>
          </div>
          <h2 className="text-xl font-bold text-white">
            Picture-Based Paper 26.2 Setup Guide
          </h2>
          <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
            Follow the five illustrated stages below to connect your Discord bot, install{' '}
            <code className="text-blue-300">SyncWhitelist-Paper-26.2.jar</code>, and activate pre-login verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="text-xs text-neutral-300 tabular-nums px-3 py-2 rounded-lg bg-[#101114] border border-white/10">
            Progress: <strong className="text-emerald-400">{completedCount} / {steps.length}</strong>
          </div>

          <div className="flex items-center p-1 bg-[#101114] rounded-lg border border-white/10">
            <button
              type="button"
              onClick={() => setViewMode('guided')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center space-x-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                viewMode === 'guided'
                  ? 'bg-blue-600 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Step by Step</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('gallery')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center space-x-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                viewMode === 'gallery'
                  ? 'bg-blue-600 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>All 5 Pictures</span>
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'guided' ? (
        /* Guided Step-by-Step Visual Walkthrough */
        <div className="space-y-5">
          {/* Step Selector Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {steps.map((step, idx) => {
              const isActive = idx === activeStepIndex;
              const isDone = !!completedSteps[step.id];
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isActive
                      ? 'bg-blue-600/15 border-blue-500 text-white'
                      : 'bg-[#18191c] border-white/10 text-neutral-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono tabular-nums text-neutral-400">
                      Step {step.number}
                    </div>
                    <div className="text-xs font-semibold truncate">{step.title}</div>
                  </div>
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-neutral-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Step Split View: Picture + Instructions */}
          <div className="bg-[#18191c] rounded-2xl border border-white/10 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              {renderStepImage(activeStep, activeStepIndex)}
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="text-xs text-neutral-400 tabular-nums">
                  <span>Step {activeStep.number}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{activeStep.subtitle}</span>
                </div>

                <h3 className="text-lg font-bold text-white">{activeStep.title}</h3>

                <ol className="space-y-2.5 text-xs text-neutral-300 leading-relaxed list-decimal list-inside">
                  {activeStep.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ol>

                {/* Contextual Action Helper for Current Step */}
                {activeStep.id === 'step-1' && (
                  <div className="pt-2">
                    <a
                      href="https://discord.com/developers/applications"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-[#5865F2] hover:bg-[#4752c4] text-white text-xs font-semibold transition-colors"
                    >
                      <span>Open Discord Developer Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {activeStep.id === 'step-2' && (
                  <div className="pt-2 space-y-2">
                    <div className="bg-[#101114] p-3 rounded-xl border border-white/10 font-mono text-[11px] text-neutral-300 flex items-center justify-between gap-2">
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
                  </div>
                )}

                {activeStep.id === 'step-3' && (
                  <div className="pt-2 space-y-2">
                    <div className="bg-[#101114] p-3 rounded-xl border border-white/10 font-mono text-[11px] text-neutral-300 overflow-x-auto relative">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(configSnippet, 'step3Config')}
                        className="float-right px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] flex items-center space-x-1 cursor-pointer"
                      >
                        {copiedKey === 'step3Config' ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedKey === 'step3Config' ? 'Copied' : 'Copy YAML'}</span>
                      </button>
                      <pre className="whitespace-pre leading-relaxed text-neutral-300">{configSnippet}</pre>
                    </div>
                  </div>
                )}

                {activeStep.id === 'step-4' && (
                  <div className="pt-2">
                    <div className="bg-[#101114] p-3 rounded-xl border border-white/10 font-mono text-xs text-cyan-300 flex items-center justify-between">
                      <span>/sendpanel</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard('/sendpanel', 'sendpanelCmd')}
                        className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-xs flex items-center space-x-1 cursor-pointer"
                      >
                        {copiedKey === 'sendpanelCmd' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedKey === 'sendpanelCmd' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {activeStep.id === 'step-5' && (
                  <div className="pt-2">
                    <div className="bg-[#101114] p-3 rounded-xl border border-white/10 text-xs text-neutral-300 font-mono">
                      Storage file: <span className="text-emerald-400">plugins/SyncWhitelist/whitelist.json</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Controls: Complete + Prev/Next */}
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleStepComplete(activeStep.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 cursor-pointer transition-colors ${
                    completedSteps[activeStep.id]
                      ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-300'
                      : 'bg-[#101114] border border-white/15 text-neutral-200 hover:border-white/30'
                  }`}
                >
                  {completedSteps[activeStep.id] ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Circle className="w-4 h-4 text-neutral-400" />
                  )}
                  <span>{completedSteps[activeStep.id] ? 'Step Completed' : 'Mark Complete'}</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    disabled={activeStepIndex === 0}
                    onClick={() => setActiveStepIndex((i) => Math.max(0, i - 1))}
                    className="px-3 py-2 rounded-lg bg-[#101114] border border-white/10 text-xs font-medium text-neutral-200 hover:border-white/25 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    disabled={activeStepIndex === steps.length - 1}
                    onClick={() => setActiveStepIndex((i) => Math.min(steps.length - 1, i + 1))}
                    className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Next Step</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* All 5 Pictures Grid Overview */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {steps.map((step, idx) => (
            <div
              key={step.id}
              className="bg-[#18191c] rounded-2xl border border-white/10 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {renderStepImage(step, idx)}

                <div className="flex items-start justify-between gap-3 pt-1">
                  <div>
                    <div className="text-xs text-neutral-400 tabular-nums">
                      Step {step.number} · {step.subtitle}
                    </div>
                    <h3 className="text-base font-bold text-white mt-0.5">{step.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleStepComplete(step.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 shrink-0 cursor-pointer border ${
                      completedSteps[step.id]
                        ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#101114] border-white/10 text-neutral-300 hover:border-white/25'
                    }`}
                  >
                    {completedSteps[step.id] ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-neutral-500" />
                    )}
                    <span>{completedSteps[step.id] ? 'Done' : 'Check'}</span>
                  </button>
                </div>

                <ol className="space-y-1.5 text-xs text-neutral-300 leading-relaxed list-decimal list-inside">
                  {step.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ol>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setActiveStepIndex(idx);
                    setViewMode('guided');
                  }}
                  className="text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
                >
                  Open Step {step.number} Details
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="text-neutral-400 hover:text-white flex items-center space-x-1 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Full Size</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Paper 26.2 Commands Reference */}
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

      {/* Lightbox Modal for Inspecting Setup Pictures */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="bg-[#18191c] border border-white/15 rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs text-neutral-400 tabular-nums">
                  Step {steps[lightboxIndex].number} of 05 · {steps[lightboxIndex].subtitle}
                </div>
                <h4 className="text-sm font-bold text-white truncate">
                  {steps[lightboxIndex].title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="p-2 rounded-lg bg-[#101114] hover:bg-white/10 text-neutral-300 hover:text-white cursor-pointer"
                aria-label="Close image preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#0d0e11] p-3">
              <img
                src={steps[lightboxIndex].image}
                alt={steps[lightboxIndex].imageAlt}
                referrerPolicy="no-referrer"
                className="w-full max-h-[70vh] object-contain rounded-lg mx-auto"
              />
            </div>

            <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-between gap-4">
              <p className="text-xs text-neutral-300">{steps[lightboxIndex].caption}</p>
              <div className="flex items-center space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev !== null ? (prev - 1 + steps.length) % steps.length : 0
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#101114] border border-white/10 text-xs text-white hover:border-white/25 flex items-center space-x-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) => (prev !== null ? (prev + 1) % steps.length : 0))
                  }
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white flex items-center space-x-1 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
