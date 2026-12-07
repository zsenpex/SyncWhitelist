import React, { useState } from 'react';
import { AppConfig, CodeFile } from '../types';
import { getVelocityFiles, getPaperFiles } from '../data/sourceCode';
import { generateProjectZip } from '../utils/zipGenerator';
import {
  FileCode,
  Download,
  Copy,
  Check,
  Archive,
  CheckCircle2,
  Server,
  ShieldCheck
} from 'lucide-react';

interface CodeViewerProps {
  config: AppConfig;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ config }) => {
  const [activeProject, setActiveProject] = useState<'velocity' | 'paper'>('paper');
  const rawVelocityFiles = getVelocityFiles(config);
  const rawPaperFiles = getPaperFiles(config);

  const velocityJarFile: CodeFile = {
    path: 'velocity/plugins/SyncWhitelist.jar',
    name: 'SyncWhitelist.jar [Compiled Plugin]',
    language: 'jar',
    project: 'velocity',
    description: 'Pre-compiled Velocity Gateway Plugin JAR (drop into velocity/plugins/). Shaded with JDA 5.2.1 & SnakeYAML.',
    content: `# ===================================================================
#  SyncWhitelist - COMPILED VELOCITY GATEWAY PLUGIN
#  Filename: SyncWhitelist.jar
#  Author & Maker: ZSENPEX
#  Target Platform: Velocity 4.3.0 / 3.4.0 Proxy (Java 17+)
# ===================================================================
#
#  FEATURES:
#  • Gateway Bouncer: Kicks unwhitelisted players at Velocity LoginEvent.
#  • Auto-Sends Discord verification panel on every proxy restart.
#  • /sendpanel & /whitelist slash commands + modal + auto-role + audit log.
#  • /syncwhitelist (aliases: /zscraft, /swl) console & admin command.
#
#  INSTALLATION:
#  1. Drop SyncWhitelist.jar into velocity/plugins/SyncWhitelist.jar
#  2. Start Velocity once to generate config.yml, add your Bot Token.
#  3. Restart Velocity — verification panel auto-posts on startup!
# ===================================================================`
  };

  const paperJarFile: CodeFile = {
    path: 'paper/plugins/SyncWhitelist-Paper-26.2.jar',
    name: 'SyncWhitelist-Paper-26.2.jar [Compiled Plugin]',
    language: 'jar',
    project: 'paper',
    description: 'Pre-compiled Paper 26.2 Standalone Plugin JAR (api-version: 26.2, Java 25, shaded JDA 5.2.1 & Gson).',
    content: `# ===================================================================
#  SyncWhitelist - COMPILED PAPER 26.2 STANDALONE PLUGIN
#  Filename: SyncWhitelist-Paper-26.2.jar
#  Author & Maker: ZSENPEX
#  Target Platform: Paper 26.2 (api-version: '26.2', Java 25)
# ===================================================================
#
#  EXACT FEATURE PARITY WITH VELOCITY:
#  -------------------------------------------------------------------
#  • Uses AsyncPlayerPreLoginEvent (EventPriority.HIGHEST) + KICK_WHITELIST
#    with Adventure Component & clickable Discord invite link.
#  • Exact same config.yml layout (discord.*, gateway.*, kick-screen.*).
#  • Auto-sends Discord verification panel on every Paper server restart!
#  • /sendpanel & /whitelist slash commands, modal, Java/Bedrock prefix,
#    auto-role assignment, and admin audit logs.
#  • Stores whitelist in plugins/SyncWhitelist/whitelist.json.
#  • /syncwhitelist (aliases: /zscraft, /swl) with full tab-completion.
#
#  INSTALLATION:
#  1. Click "Download SyncWhitelist-Paper-26.2.jar" above.
#  2. Drop it into your Paper 26.2 server's plugins/ folder:
#     -> paper/plugins/SyncWhitelist-Paper-26.2.jar
#  3. Start Paper 26.2 (Java 25), fill in plugins/SyncWhitelist/config.yml.
#  4. Restart Paper 26.2 — panel auto-posts & pre-login bouncer is active!
# ===================================================================`
  };

  const velocityFiles = [velocityJarFile, ...rawVelocityFiles];
  const paperFiles = [paperJarFile, ...rawPaperFiles];
  const currentFiles = activeProject === 'velocity' ? velocityFiles : paperFiles;
  const [selectedFilePath, setSelectedFilePath] = useState<string>(paperJarFile.path);
  const [copied, setCopied] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);

  const activeFile = currentFiles.find((f) => f.path === selectedFilePath) || currentFiles[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSingle = () => {
    if (activeFile.language === 'jar') {
      if (activeFile.project === 'paper') {
        handleDirectBlobDownload('/downloads/SyncWhitelist-Paper-26.2.jar', 'SyncWhitelist-Paper-26.2.jar');
      } else {
        handleDirectBlobDownload('/downloads/SyncWhitelist.jar', 'SyncWhitelist.jar');
      }
      return;
    }
    const blob = new Blob([activeFile.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDirectBlobDownload = async (url: string, filename: string) => {
    try {
      setDownloadingFile(filename);
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Download failed, using direct anchor fallback:', err);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloadingFile(null);
    }
  };

  const handleDownloadZip = async () => {
    try {
      setIsZipping(true);
      const zipBlob = await generateProjectZip(config);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'SyncWhitelist.zip';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to create zip:', err);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Ready-to-Run Compiled JAR Binaries Banner */}
      <div className="bg-gradient-to-r from-emerald-950/70 via-[#102016] to-[#0e161f] border-2 border-emerald-500/50 rounded-2xl p-6 shadow-2xl space-y-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500 text-black">
                <Download className="w-5 h-5 font-black" />
              </span>
              <h3 className="text-xl font-black text-white tracking-tight">
                Plugin Downloads: <span className="text-emerald-400 font-mono">SyncWhitelist</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Maker: ZSENPEX
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Velocity + Paper 26.2 Editions
              </span>
            </div>
            <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
              Both editions share the exact same <strong>config.yml</strong>, Discord verification panel (auto-sent on every restart), Java &amp; Bedrock support, and kick screen bouncer. Choose Velocity for proxy networks or <strong>Paper 26.2</strong> for standalone Paper servers!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() =>
                handleDirectBlobDownload(
                  '/downloads/SyncWhitelist-Paper-26.2.jar',
                  'SyncWhitelist-Paper-26.2.jar'
                )
              }
              disabled={downloadingFile === 'SyncWhitelist-Paper-26.2.jar'}
              className="px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-400 hover:to-cyan-300 disabled:opacity-50 text-black font-black text-xs flex items-center space-x-2 transition-all shadow-xl active:scale-95 cursor-pointer"
            >
              <Download className="w-4 h-4 font-black" />
              <span>
                {downloadingFile === 'SyncWhitelist-Paper-26.2.jar'
                  ? 'Downloading Paper JAR...'
                  : 'Download Paper 26.2 .JAR'}
              </span>
            </button>

            <button
              onClick={() =>
                handleDirectBlobDownload(
                  '/downloads/SyncWhitelist.jar',
                  'SyncWhitelist.jar'
                )
              }
              disabled={downloadingFile === 'SyncWhitelist.jar'}
              className="px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 disabled:opacity-50 text-black font-black text-xs flex items-center space-x-2 transition-all shadow-xl active:scale-95 cursor-pointer"
            >
              <Download className="w-4 h-4 font-black" />
              <span>
                {downloadingFile === 'SyncWhitelist.jar'
                  ? 'Downloading Velocity JAR...'
                  : 'Download Velocity .JAR'}
              </span>
            </button>

            <button
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white font-bold text-xs flex items-center space-x-2 transition-all border border-white/10 cursor-pointer"
            >
              <Archive className="w-4 h-4 text-emerald-400" />
              <span>{isZipping ? 'Packaging ZIP...' : 'Download Source (.ZIP)'}</span>
            </button>
          </div>
        </div>

        {/* 2 Cards: Velocity Gateway JAR & Paper 26.2 Standalone JAR */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Paper 26.2 JAR Card */}
          <div className="bg-[#14181c] p-4 rounded-xl border border-blue-500/40 flex flex-col justify-between space-y-4 shadow-lg">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                    <Server className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white font-mono">SyncWhitelist-Paper-26.2.jar</h4>
                    <span className="text-[10px] text-neutral-400 font-mono">By ZSENPEX • Paper 26.2 (api-version: 26.2) • Java 25</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                  Paper 26.2 JAR
                </span>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Exact standalone copy for <strong>Paper 26.2</strong>! Intercepts <code>AsyncPlayerPreLoginEvent</code>, kicks unwhitelisted players with your Discord invite, auto-sends the panel on restart, and handles <code>/whitelist</code> &amp; <code>/syncwhitelist</code>.
              </p>
              <div className="text-[11px] font-mono text-cyan-300 bg-black/50 p-2 rounded-lg border border-white/5">
                Drop into: <code className="text-white">paper/plugins/SyncWhitelist-Paper-26.2.jar</code>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() =>
                  handleDirectBlobDownload(
                    '/downloads/SyncWhitelist-Paper-26.2.jar',
                    'SyncWhitelist-Paper-26.2.jar'
                  )
                }
                disabled={downloadingFile === 'SyncWhitelist-Paper-26.2.jar'}
                className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Paper 26.2 .JAR</span>
              </button>

              <button
                onClick={() => {
                  setActiveProject('paper');
                  setSelectedFilePath(paperFiles[0].path);
                }}
                className="py-2.5 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white font-semibold text-xs transition-all cursor-pointer"
              >
                View Code
              </button>
            </div>
          </div>

          {/* Velocity JAR Card */}
          <div className="bg-[#14181c] p-4 rounded-xl border border-emerald-500/30 flex flex-col justify-between space-y-4 shadow-lg">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white font-mono">SyncWhitelist.jar</h4>
                    <span className="text-[10px] text-neutral-400 font-mono">By ZSENPEX • Velocity 4.3.0 / 3.4.0 • Java 17+</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  Velocity Proxy JAR
                </span>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                For multi-server Velocity networks: evaluates incoming connections at the proxy gateway, stops unwhitelisted players before they reach backend Paper nodes, and manages Discord verification.
              </p>
              <div className="text-[11px] font-mono text-emerald-300 bg-black/50 p-2 rounded-lg border border-white/5">
                Drop into: <code className="text-white">velocity/plugins/SyncWhitelist.jar</code>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() =>
                  handleDirectBlobDownload(
                    '/downloads/SyncWhitelist.jar',
                    'SyncWhitelist.jar'
                  )
                }
                disabled={downloadingFile === 'SyncWhitelist.jar'}
                className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Velocity .JAR</span>
              </button>

              <button
                onClick={() => {
                  setActiveProject('velocity');
                  setSelectedFilePath(velocityFiles[0].path);
                }}
                className="py-2.5 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white font-semibold text-xs transition-all cursor-pointer"
              >
                View Code
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Code Browser Header */}
      <div className="bg-[#18191c] p-4 rounded-2xl border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              setActiveProject('paper');
              setSelectedFilePath(paperFiles[0].path);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeProject === 'paper'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Paper 26.2 Plugin ({paperFiles.length} files)
          </button>
          <button
            onClick={() => {
              setActiveProject('velocity');
              setSelectedFilePath(velocityFiles[0].path);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeProject === 'velocity'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Velocity Gateway Plugin ({velocityFiles.length} files)
          </button>
        </div>

        <button
          onClick={handleDownloadZip}
          disabled={isZipping}
          className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer"
        >
          <Archive className="w-3.5 h-3.5" />
          <span>{isZipping ? 'Generating ZIP...' : 'Download Full Source (.ZIP)'}</span>
        </button>
      </div>

      {/* Code Viewer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[580px]">
        {/* Left: File Tree */}
        <div className="lg:col-span-4 bg-[#141518] rounded-2xl border border-white/5 p-4 space-y-2">
          <div className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider px-2 pb-1 border-b border-white/5 flex items-center justify-between">
            <span>Project Files</span>
            <span className={`font-mono text-[10px] ${activeProject === 'paper' ? 'text-blue-400' : 'text-emerald-400'}`}>
              {activeProject === 'paper' ? 'Paper 26.2 Module' : 'Velocity Module'}
            </span>
          </div>

          <div className="space-y-1 overflow-y-auto max-h-[520px] scrollbar-thin pr-1">
            {currentFiles.map((file) => {
              const isSelected = file.path === activeFile.path;
              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedFilePath(file.path)}
                  className={`w-full text-left p-2.5 rounded-xl text-xs font-mono transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                      : 'text-neutral-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    {file.language === 'jar' ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                    ) : (
                      <FileCode className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-emerald-400' : 'text-neutral-500'}`} />
                    )}
                    <span className={`truncate ${file.language === 'jar' ? 'font-bold text-emerald-300' : ''}`}>
                      {file.name}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] uppercase font-sans px-1.5 py-0.5 rounded ${
                      file.language === 'jar'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                        : 'text-neutral-500'
                    }`}
                  >
                    {file.language}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Code Content Display */}
        <div className="lg:col-span-8 bg-[#141518] rounded-2xl border border-white/5 flex flex-col overflow-hidden shadow-xl">
          {/* File Header */}
          <div className="bg-[#18191c] px-5 py-3 border-b border-white/5 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-white font-mono flex items-center space-x-2">
                <span>{activeFile.path}</span>
                {activeFile.language === 'jar' && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Compiled Binary Ready
                  </span>
                )}
              </div>
              <p className="text-[11px] text-neutral-400 font-sans">{activeFile.description}</p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleCopy}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white font-semibold flex items-center space-x-1.5 transition-all cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                onClick={handleDownloadSingle}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs text-white font-bold flex items-center space-x-1.5 transition-all shadow-md cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{activeFile.language === 'jar' ? 'Download .JAR' : 'Save File'}</span>
              </button>
            </div>
          </div>

          {/* If viewing a JAR file, display a prominent quick download station */}
          {activeFile.language === 'jar' && (
            <div className="bg-gradient-to-r from-emerald-950/40 to-blue-950/30 p-4 border-b border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span className="text-xs font-bold text-white">Direct Download Link Active</span>
                </div>
                <p className="text-[11px] text-neutral-400">
                  {activeFile.project === 'paper' ? (
                    <>
                      Ready to drop into <code>paper/plugins/</code> • Filename:{' '}
                      <strong className="text-blue-300">SyncWhitelist-Paper-26.2.jar</strong>
                    </>
                  ) : (
                    <>
                      Ready to drop into <code>velocity/plugins/</code> • Filename:{' '}
                      <strong className="text-emerald-300">SyncWhitelist.jar</strong>
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                {activeFile.project === 'paper' ? (
                  <button
                    onClick={() =>
                      handleDirectBlobDownload(
                        '/downloads/SyncWhitelist-Paper-26.2.jar',
                        'SyncWhitelist-Paper-26.2.jar'
                      )
                    }
                    disabled={downloadingFile === 'SyncWhitelist-Paper-26.2.jar'}
                    className="px-3.5 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 disabled:opacity-50 text-black font-extrabold text-xs flex items-center space-x-1.5 transition-all shadow-md cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download SyncWhitelist-Paper-26.2.jar</span>
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      handleDirectBlobDownload(
                        '/downloads/SyncWhitelist.jar',
                        'SyncWhitelist.jar'
                      )
                    }
                    disabled={downloadingFile === 'SyncWhitelist.jar'}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-extrabold text-xs flex items-center space-x-1.5 transition-all shadow-md cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download SyncWhitelist.jar</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Code Viewer */}
          <div className="flex-1 p-5 overflow-auto bg-[#0f1013] font-mono text-xs leading-relaxed max-h-[520px] scrollbar-thin text-neutral-200">
            <pre>
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
