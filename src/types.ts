export type MinecraftPlatform = 'JAVA' | 'BEDROCK';

export interface WhitelistEntry {
  id: string;
  username: string;
  platform: MinecraftPlatform;
  discordId: string;
  discordTag: string;
  avatarUrl?: string;
  timestamp: number;
}

export interface BackendServer {
  id: string;
  name: string;
  type: string;
  port: number;
  online: boolean;
  latencyMs: number;
  description: string;
}

export interface AppConfig {
  botToken: string;
  guildId: string;
  panelChannelId: string;
  adminLogChannelId: string;
  discordInvite: string;
  kickMessageTitle: string;
  kickMessageSubtitle: string;
  kickMessageInstructions: string;
  kickMessageFooter: string;
  bedrockPrefix: string;
  enableProxyGateway: boolean;
  floodgateMode: boolean;
  panelTitle: string;
  panelDescription: string;
  roleToGiveOnWhitelist?: string;
}

export interface CodeFile {
  path: string;
  name: string;
  language: string;
  content: string;
  description: string;
  project: 'velocity' | 'paper';
}
