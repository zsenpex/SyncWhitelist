import React, { useState } from 'react';
import { AppConfig, WhitelistEntry } from '../types';
import { 
  Bot, 
  MessageSquare, 
  ShieldAlert, 
  CheckCircle2, 
  Gamepad2, 
  Coffee, 
  Box, 
  Sparkles,
  Send,
  User,
  Clock,
  Check,
  ChevronRight,
  RefreshCw
} from 'lucide-react';

interface DiscordSimulatorProps {
  config: AppConfig;
  entries: WhitelistEntry[];
  onAddWhitelist: (entry: WhitelistEntry) => void;
  connectedServersCount: number;
}

export const DiscordSimulator: React.FC<DiscordSimulatorProps> = ({
  config,
  entries,
  onAddWhitelist,
  connectedServersCount,
}) => {
  const [activeChannel, setActiveChannel] = useState<'panel' | 'logs'>('panel');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputUsername, setInputUsername] = useState('');
  const [pendingUsername, setPendingUsername] = useState<string | null>(null);
  const [ephemeralFeedback, setEphemeralFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    player?: string;
    platform?: 'JAVA' | 'BEDROCK';
  } | null>(null);
  const [restartCount, setRestartCount] = useState(1);
  const [lastRestartTime, setLastRestartTime] = useState('Today at 12:00 PM (Startup)');
  const [restartToast, setRestartToast] = useState(false);

  const handleSimulateRestart = () => {
    setRestartCount(prev => prev + 1);
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLastRestartTime('Today at ' + timeStr + ' (Restart #' + (restartCount + 1) + ')');
    setRestartToast(true);
    setTimeout(() => setRestartToast(false), 3500);
  };

  const handleOpenModal = () => {
    setInputUsername('');
    setIsModalOpen(true);
    setEphemeralFeedback(null);
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputUsername.trim();
    if (!trimmed) return;
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(trimmed)) {
      setEphemeralFeedback({
        type: 'error',
        message: 'Invalid username! Minecraft usernames must be 3-16 characters containing letters, numbers, or underscores.',
      });
      setIsModalOpen(false);
      return;
    }
    setPendingUsername(trimmed);
    setIsModalOpen(false);
  };

  const handleSelectPlatform = (platform: 'JAVA' | 'BEDROCK') => {
    if (!pendingUsername) return;

    let finalName = pendingUsername;
    if (platform === 'BEDROCK') {
      const prefix = config.bedrockPrefix || '.';
      if (!finalName.startsWith(prefix)) {
        finalName = prefix + finalName;
      }
    }

    const newEntry: WhitelistEntry = {
      id: Math.random().toString(36).substring(2, 9),
      username: finalName,
      platform,
      discordId: '9841285091823901',
      discordTag: 'PlayerAlex#4021',
      timestamp: Date.now(),
    };

    onAddWhitelist(newEntry);
    setEphemeralFeedback({
      type: 'success',
      message: `You have been whitelisted as **${finalName}** (${platform})! You can now join the Minecraft server immediately.`,
      player: finalName,
      platform,
    });
    setPendingUsername(null);
  };

  return (
    <div className="bg-[#1e1f22] text-[#dbdee1] rounded-2xl border border-[#2b2d31] shadow-2xl overflow-hidden flex flex-col h-[740px]">
      {/* Discord Header bar */}
      <div className="bg-[#2b2d31] px-5 py-3.5 border-b border-[#1f2023] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-[#5865F2] flex items-center justify-center text-white font-bold text-sm shadow-md">
            MC
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-white text-sm">SyncWhitelist Discord Server</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#5865F2]/20 text-[#5865F2]">BY ZSENPEX</span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-[#949ba4]">
              <span># {activeChannel === 'panel' ? 'whitelist-verification' : 'admin-whitelist-logs'}</span>
              <span>•</span>
              <span className="flex items-center space-x-1 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Bot Online</span>
              </span>
            </div>
          </div>
        </div>

        {/* Channel Switcher */}
        <div className="flex items-center bg-[#1e1f22] p-1 rounded-xl border border-[#313338]">
          <button
            onClick={() => setActiveChannel('panel')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-all ${
              activeChannel === 'panel'
                ? 'bg-[#5865F2] text-white shadow-sm'
                : 'text-[#949ba4] hover:text-white hover:bg-[#2b2d31]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span># whitelist-verification</span>
          </button>
          <button
            onClick={() => setActiveChannel('logs')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-all ${
              activeChannel === 'logs'
                ? 'bg-[#5865F2] text-white shadow-sm'
                : 'text-[#949ba4] hover:text-white hover:bg-[#2b2d31]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span># admin-logs</span>
            {entries.length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-red-500/80 text-white text-[10px]">
                {entries.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Discord Chat Viewport */}
      <div className="flex-1 p-6 overflow-y-auto space-y-5 bg-[#313338] flex flex-col justify-between">
        <div className="space-y-6">
          {activeChannel === 'panel' ? (
            /* Whitelist Channel Panel View */
            <div className="space-y-4">
              {/* Auto-Send on Restart Notification Bar */}
              <div className="bg-[#2b2d31] border border-emerald-500/30 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-md">
                <div className="flex items-center space-x-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <RefreshCw className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-white">Auto-Send on Restart:</span>
                      <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        ACTIVE
                      </span>
                    </div>
                    <span className="text-[#949ba4] text-[11px]">
                      Sends automatically to channel ID: <code className="text-emerald-300 font-mono">{config.panelChannelId || '109283746591029385'}</code> on every Paper 26.2 restart.
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleSimulateRestart}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center space-x-1.5 transition-all shadow-sm active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Simulate Paper Restart</span>
                </button>
              </div>

              {restartToast && (
                <div className="bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs p-3 rounded-xl flex items-center space-x-2 animate-in fade-in slide-in-from-top-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>Paper 26.2 Server Restarted!</strong> The whitelist verification button panel was refreshed and automatically posted to channel #{config.panelChannelId || '109283746591029385'}.
                  </span>
                </div>
              )}
              {/* Bot Message Header */}
              <div className="flex items-start space-x-3.5">
                <div className="w-10 h-10 rounded-full bg-[#5865F2] flex items-center justify-center text-white shadow-lg flex-shrink-0">
                  <Bot className="w-6 h-6" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-white hover:underline cursor-pointer text-sm">
                      SyncWhitelist Bot
                    </span>
                    <span className="bg-[#5865F2] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      APP
                    </span>
                    <span className="text-xs text-[#949ba4]">{lastRestartTime}</span>
                  </div>

                  {/* Whitelist Embed */}
                  <div className="bg-[#2b2d31] border-l-4 border-[#5865F2] rounded-r-xl p-5 max-w-xl shadow-xl space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h4 className="text-white font-bold text-base flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 text-[#5865F2]" />
                          <span>{config.panelTitle || 'Server Whitelist Verification'}</span>
                        </h4>
                        <p className="text-xs text-[#dbdee1] leading-relaxed">
                          {config.panelDescription || 'Click the button below to link and whitelist your Minecraft account.'}
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-black/30 border border-white/10 flex items-center justify-center text-emerald-400">
                        <Gamepad2 className="w-6 h-6" />
                      </div>
                    </div>

                    <div className="p-3 bg-[#1e1f22]/70 rounded-lg border border-white/5 space-y-1.5 text-xs">
                      <div className="flex items-center space-x-2 text-[#b5bac1]">
                        <Coffee className="w-3.5 h-3.5 text-amber-400" />
                        <span><strong>Java Edition:</strong> Supports standard Mojang usernames</span>
                      </div>
                      <div className="flex items-center space-x-2 text-[#b5bac1]">
                        <Box className="w-3.5 h-3.5 text-sky-400" />
                        <span>
                          <strong>Bedrock Edition:</strong> Automatically formats with{' '}
                          <code className="bg-black/40 px-1 py-0.5 rounded text-amber-300">
                            {config.bedrockPrefix || '.'}
                          </code>{' '}
                          prefix for Geyser/Floodgate
                        </span>
                      </div>
                    </div>

                    {/* Action Button: Whitelist Account */}
                    <div className="pt-1">
                      <button
                        onClick={handleOpenModal}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#5865F2] hover:bg-[#4752c4] text-white font-medium text-sm flex items-center justify-center space-x-2 transition-all shadow-md active:scale-95"
                      >
                        <Gamepad2 className="w-4 h-4" />
                        <span>{config.panelTitle ? '📝 Whitelist Account' : '📝 Whitelist Account'}</span>
                      </button>
                    </div>

                    <div className="text-[11px] text-[#949ba4] pt-2 border-t border-white/5 flex items-center justify-between">
                      <span>SyncWhitelist System • Maker: ZSENPEX</span>
                      <span className="text-emerald-400 font-mono">Auto-Key Active</span>
                    </div>
                  </div>

                  {/* Step 2 Prompt: Select Platform (Java vs Bedrock) */}
                  {pendingUsername && (
                    <div className="bg-[#2b2d31] border-l-4 border-amber-400 rounded-r-xl p-4 max-w-xl shadow-xl space-y-3 mt-3 animate-in fade-in slide-in-from-top-2">
                      <div className="text-xs text-[#949ba4] font-medium flex items-center space-x-1">
                        <span>Only you can see this •</span>
                        <span className="text-amber-400">Interactive Prompt</span>
                      </div>
                      <div className="space-y-1">
                        <h5 className="text-white font-semibold text-sm">
                          Select Edition for: <span className="text-emerald-400 font-mono">`{pendingUsername}`</span>
                        </h5>
                        <p className="text-xs text-[#dbdee1]">
                          Are you playing on PC (Java) or Console/Mobile/Windows Bedrock?
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2.5 pt-1">
                        <button
                          onClick={() => handleSelectPlatform('JAVA')}
                          className="px-4 py-2 rounded-lg bg-[#248046] hover:bg-[#1a6334] text-white font-semibold text-xs flex items-center space-x-2 shadow-sm transition-all active:scale-95"
                        >
                          <Coffee className="w-3.5 h-3.5" />
                          <span>☕ Java Edition</span>
                        </button>
                        <button
                          onClick={() => handleSelectPlatform('BEDROCK')}
                          className="px-4 py-2 rounded-lg bg-[#5865F2] hover:bg-[#4752c4] text-white font-semibold text-xs flex items-center space-x-2 shadow-sm transition-all active:scale-95"
                        >
                          <Box className="w-3.5 h-3.5" />
                          <span>🧱 Bedrock Edition ({config.bedrockPrefix || '.'}{pendingUsername})</span>
                        </button>
                        <button
                          onClick={() => setPendingUsername(null)}
                          className="px-3 py-2 rounded-lg bg-[#4e5058] hover:bg-[#6d6f78] text-white text-xs transition-all"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Ephemeral Feedback */}
                  {ephemeralFeedback && (
                    <div
                      className={`p-3.5 rounded-xl text-xs max-w-xl flex items-start space-x-3 shadow-md border ${
                        ephemeralFeedback.type === 'success'
                          ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
                          : 'bg-rose-950/40 border-rose-500/30 text-rose-200'
                      }`}
                    >
                      {ephemeralFeedback.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 space-y-1">
                        <div className="font-semibold text-white">
                          {ephemeralFeedback.type === 'success' ? '✅ Whitelist Successful!' : '❌ Error'}
                        </div>
                        <div
                          dangerouslySetInnerHTML={{
                            __html: ephemeralFeedback.message.replace(
                              /\*\*(.*?)\*\*/g,
                              '<strong class="text-white">$1</strong>'
                            ),
                          }}
                        />
                        {ephemeralFeedback.type === 'success' && (
                          <div className="text-[11px] text-emerald-300/80 pt-1">
                            Saved to <code>plugins/SyncWhitelist/whitelist.json</code> on Paper 26.2 ({connectedServersCount} active node(s))!
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Admin Log Channel View */
            <div className="space-y-4">
              <div className="text-xs text-[#949ba4] bg-[#2b2d31]/50 p-3 rounded-xl border border-white/5 flex items-center justify-between">
                <span>Displaying live Discord audit embeds sent to <code className="bg-black/30 px-1 py-0.5 rounded text-amber-300">admin-log-channel-id</code></span>
                <span className="text-[11px] font-mono">{entries.length} log(s)</span>
              </div>

              {entries.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#2b2d31] flex items-center justify-center mx-auto text-[#949ba4]">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-[#949ba4]">No whitelist events recorded yet.</p>
                  <p className="text-xs text-[#80848e]">
                    Click the "Whitelist Account" button in #whitelist-verification to simulate a player submission!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {entries.slice().reverse().map((entry) => (
                    <div key={entry.id} className="flex items-start space-x-3 text-xs">
                      <div className="w-9 h-9 rounded-full bg-[#5865F2] flex items-center justify-center text-white flex-shrink-0">
                        <Bot className="w-5 h-5" />
                      </div>
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-white">SyncWhitelist Bot</span>
                          <span className="bg-[#5865F2] text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                            APP
                          </span>
                          <span className="text-[11px] text-[#949ba4]">
                            {new Date(entry.timestamp).toLocaleTimeString()}
                          </span>
                        </div>

                        {/* Audit Embed */}
                        <div className={`bg-[#2b2d31] rounded-r-lg p-3.5 max-w-lg border-l-4 shadow-md space-y-2 ${
                          entry.platform === 'JAVA' ? 'border-emerald-500' : 'border-sky-500'
                        }`}>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white text-xs flex items-center space-x-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Player Whitelist Registered</span>
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center space-x-1 ${
                              entry.platform === 'JAVA' 
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' 
                                : 'bg-sky-950 text-sky-300 border border-sky-800'
                            }`}>
                              {entry.platform === 'JAVA' ? <Coffee className="w-2.5 h-2.5" /> : <Box className="w-2.5 h-2.5" />}
                              <span>{entry.platform}</span>
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                            <div>
                              <div className="text-[#949ba4]">Minecraft Username</div>
                              <div className="font-mono text-white font-semibold">`{entry.username}`</div>
                            </div>
                            <div>
                              <div className="text-[#949ba4]">Discord User</div>
                              <div className="text-white font-medium">{entry.discordTag}</div>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-[#949ba4]">
                            <span className="text-emerald-400 flex items-center space-x-1">
                              <Check className="w-3 h-3" />
                              <span>Stored in Paper plugins/SyncWhitelist/whitelist.json</span>
                            </span>
                            <span>ID: {entry.id}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Discord Chat Input Box footer */}
        <div className="bg-[#383a40] rounded-xl px-4 py-2.5 flex items-center space-x-3 text-xs text-[#949ba4]">
          <span className="text-[#80848e]">+</span>
          <span className="flex-1">
            {activeChannel === 'panel' 
              ? 'Message #whitelist-verification (or type /sendpanel as Admin)' 
              : 'Message #admin-whitelist-logs (Admin read-only)'}
          </span>
          <Send className="w-4 h-4 text-[#80848e] cursor-not-allowed opacity-50" />
        </div>
      </div>

      {/* Interactive Modal Popup (Authentic Discord Modal design) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#313338] w-full max-w-md rounded-2xl border border-[#3f4147] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">Enter player username for whitelist</h3>
                <p className="text-xs text-[#949ba4]">
                  Please enter your exact in-game Minecraft name. If playing on Bedrock, you will be prompted in the next step.
                </p>
              </div>

              <form onSubmit={handleModalSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-[#b5bac1] uppercase tracking-wide">
                    Minecraft Username <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={inputUsername}
                    onChange={(e) => setInputUsername(e.target.value)}
                    placeholder="e.g. Notch, Alex, or Player123"
                    autoFocus
                    required
                    className="w-full bg-[#1e1f22] border border-[#232428] focus:border-[#5865F2] focus:ring-1 focus:ring-[#5865F2] rounded-lg px-3.5 py-2.5 text-white text-sm outline-none transition-all"
                  />
                  <div className="text-[10px] text-[#949ba4]">
                    3-16 characters. Standard alphanumeric characters.
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-3 pt-2 bg-[#2b2d31] -mx-5 -mb-5 px-5 py-4 border-t border-[#232428]">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-white hover:underline transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#5865F2] hover:bg-[#4752c4] text-white text-xs font-semibold shadow-md transition-all active:scale-95"
                  >
                    Submit
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
