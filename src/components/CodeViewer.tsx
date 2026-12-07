import React, { useState } from 'react';
import { AppConfig, CodeFile } from '../types';
import { getPaperFiles } from '../data/sourceCode';
import { generateProjectZip, buildReadmeContent } from '../utils/zipGenerator';
import {
  FileCode,
  Download,
  Copy,
  Check,
  Archive,
  Server
} from 'lucide-react';

interface CodeViewerProps {
  config: AppConfig;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ config }) => {
  const rawPaperFiles = getPaperFiles(config);

  const paperJarFile: CodeFile = {
    path: 'paper/plugins/SyncWhitelist-Paper-26.2.jar',
    name: 'SyncWhitelist-Paper-26.2.jar [Compiled Plugin]',
    language: 'jar',
    project: 'paper',
    description: 'Pre-compiled Paper 26.2 Plugin JAR (api-version: 26.2, Java 25, shaded JDA 5.2.1 & Gson).',
    content: `# ===================================================================
#  SyncWhitelist - COMPILED PAPER 26.2 PLUGIN
#  Filename: SyncWhitelist-Paper-26.2.jar
#  Author & Maker: ZSENPEX
#  Target Platform: Paper 26.2 (api-version: '26.2', Java 25)
# ===================================================================
#
#  CORE FEATURES:
#  -------------------------------------------------------------------
#  • Pre-Login Bouncer: Uses AsyncPlayerPreLoginEvent (HIGHEST) +
#    KICK_WHITELIST with Adventure Component & clickable Discord link.
#  • Auto-Panel on Restart: Sends the interactive verification button
#    to discord.panel-channel-id on every Paper 26.2 server startup.
#  • Slash Commands & Modals: /sendpanel & /whitelist, Java & Bedrock
#    prefix support, auto-role assignment, and admin audit logs.
#  • Local JSON Storage: Stored in plugins/SyncWhitelist/whitelist.json.
#  • Admin Commands: /syncwhitelist (aliases: /zscraft, /swl).
#
#  INSTALLATION:
#  -------------------------------------------------------------------
#  1. Download SyncWhitelist-Paper-26.2.jar above.
#  2. Place it into your Paper 26.2 server's plugins/ folder:
#     -> paper/plugins/SyncWhitelist-Paper-26.2.jar
#  3. Start Paper 26.2 (Java 25), fill in plugins/SyncWhitelist/config.yml.
#  4. Restart Paper 26.2 — panel auto-posts & pre-login bouncer is active!
# ===================================================================`
  };

  const readmeFile: CodeFile = {
    path: 'README.md',
    name: 'README.md [Step-by-Step Guide]',
    language: 'markdown',
    project: 'paper',
    description: 'Step-by-step Paper 26.2 setup guide with embedded docs/images/*.jpg screenshots.',
    content: buildReadmeContent(config),
  };

  const paperFiles = [paperJarFile, readmeFile, ...rawPaperFiles];
  const [selectedFilePath, setSelectedFilePath] = useState<string>(paperJarFile.path);
  const [copied, setCopied] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);

  const activeFile = paperFiles.find((f) => f.path === selectedFilePath) || paperFiles[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSingle = () => {
    if (activeFile.language === 'jar') {
      handleDirectBlobDownload('/downloads/SyncWhitelist-Paper-26.2.jar', 'SyncWhitelist-Paper-26.2.jar');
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
      a.download = 'SyncWhitelist-Paper-26.2-Source.zip';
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
      {/* Paper 26.2 Plugin Download Card */}
      <div className="bg-[#18191c] border border-blue-500/30 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2 text-xs text-neutral-400">
              <span>Paper 26.2</span>
              <span>·</span>
              <span>Java 25</span>
              <span>·</span>
              <span>Maker: ZSENPEX</span>
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight flex items-center space-x-2.5">
              <Server className="w-5 h-5 text-blue-400" />
              <span>SyncWhitelist for Paper 26.2</span>
            </h3>
            <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
              Compiled exclusively for <strong>Paper 26.2</strong>. Intercepts <code>AsyncPlayerPreLoginEvent</code> to block unwhitelisted players with your Discord kick screen, auto-sends the verification panel on every restart, and stores entries locally in <code>plugins/SyncWhitelist/whitelist.json</code>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() =>
                handleDirectBlobDownload(
                  '/downloads/SyncWhitelist-Paper-26.2.jar',
                  'SyncWhitelist-Paper-26.2.jar'
                )
              }
              disabled={downloadingFile === 'SyncWhitelist-Paper-26.2.jar'}
              className="px-4 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 disabled:opacity-50 text-black font-bold text-xs flex items-center space-x-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>
                {downloadingFile === 'SyncWhitelist-Paper-26.2.jar'
                  ? 'Downloading JAR...'
                  : 'Download SyncWhitelist-Paper-26.2.jar'}
              </span>
            </button>

            <button
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-50 text-white font-semibold text-xs flex items-center space-x-2 transition-colors border border-white/10 whitespace-nowrap cursor-pointer"
            >
              <Archive className="w-4 h-4 text-blue-400" />
              <span>{isZipping ? 'Packaging ZIP...' : 'Download Source (.ZIP)'}</span>
            </button>
          </div>
        </div>

        <div className="border-t border-white/10 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-neutral-400">
          <span>
            Install path: <code className="text-white font-mono">paper/plugins/SyncWhitelist-Paper-26.2.jar</code>
          </span>
          <span className="font-mono text-neutral-400">
            Shaded JDA 5.2.1 · Gson 2.11.0 · api-version: 26.2
          </span>
        </div>
      </div>

      {/* Code Browser Header */}
      <div className="bg-[#18191c] px-5 py-3.5 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="text-xs font-bold text-white">
          Paper 26.2 Plugin Source ({paperFiles.length} files)
        </div>

        <button
          onClick={handleDownloadZip}
          disabled={isZipping}
          className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-50 text-white text-xs font-semibold flex items-center space-x-1.5 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Archive className="w-3.5 h-3.5" />
          <span>{isZipping ? 'Generating ZIP...' : 'Download Full Source (.ZIP)'}</span>
        </button>
      </div>

      {/* Code Viewer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[580px]">
        {/* Left: File Tree */}
        <div className="lg:col-span-4 bg-[#141518] rounded-2xl border border-white/10 p-4 space-y-2">
          <div className="text-xs font-semibold text-neutral-400 px-2 pb-2 border-b border-white/10 flex items-center justify-between">
            <span>Project Files</span>
            <span className="font-mono text-[11px] text-blue-400">Paper 26.2</span>
          </div>

          <div className="space-y-1 overflow-y-auto max-h-[520px] scrollbar-thin pr-1">
            {paperFiles.map((file) => {
              const isSelected = file.path === activeFile.path;
              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedFilePath(file.path)}
                  className={`w-full text-left p-2.5 rounded-xl text-xs font-mono transition-colors flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                      : 'text-neutral-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <FileCode className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-blue-400' : 'text-neutral-500'}`} />
                    <span className={`truncate ${file.language === 'jar' ? 'font-bold text-blue-300' : ''}`}>
                      {file.name}
                    </span>
                  </div>
                  <span className="text-[10px] uppercase font-sans text-neutral-500 ml-2 shrink-0">
                    {file.language}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Code Content Display */}
        <div className="lg:col-span-8 bg-[#141518] rounded-2xl border border-white/10 flex flex-col overflow-hidden">
          <div className="bg-[#18191c] px-5 py-3 border-b border-white/10 flex items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-bold text-white font-mono truncate">
                {activeFile.path}
              </div>
              <p className="text-[11px] text-neutral-400 font-sans">{activeFile.description}</p>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-white font-semibold flex items-center space-x-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied</span>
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
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs text-white font-bold flex items-center space-x-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{activeFile.language === 'jar' ? 'Download .JAR' : 'Save File'}</span>
              </button>
            </div>
          </div>

          {activeFile.language === 'jar' && (
            <div className="bg-[#161b24] p-4 border-b border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-white">Compiled Paper 26.2 Binary Ready</div>
                <p className="text-[11px] text-neutral-400">
                  Drop into <code className="text-neutral-200">paper/plugins/</code> · Filename:{' '}
                  <strong className="text-blue-300">SyncWhitelist-Paper-26.2.jar</strong>
                </p>
              </div>

              <button
                onClick={() =>
                  handleDirectBlobDownload(
                    '/downloads/SyncWhitelist-Paper-26.2.jar',
                    'SyncWhitelist-Paper-26.2.jar'
                  )
                }
                disabled={downloadingFile === 'SyncWhitelist-Paper-26.2.jar'}
                className="px-3.5 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 disabled:opacity-50 text-black font-bold text-xs flex items-center space-x-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download SyncWhitelist-Paper-26.2.jar</span>
              </button>
            </div>
          )}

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
