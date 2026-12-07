import JSZip from 'jszip';
import { AppConfig } from '../types';
import { getPaperFiles } from '../data/sourceCode';

import step1DiscordBotImg from '../assets/images/setup_discord_bot_1796634340708.jpg';
import step2PluginsFolderImg from '../assets/images/setup_plugins_folder_1796634340150.jpg';
import step3ConfigYamlImg from '../assets/images/setup_config_yaml_1796634340839.jpg';
import step4AutoPanelImg from '../assets/images/setup_auto_panel_1796634341339.jpg';
import step5PlayerFlowImg from '../assets/images/setup_player_flow_1796634342083.jpg';

const README_IMAGES = [
  { zipPath: 'docs/images/step-1-discord-bot.jpg', url: step1DiscordBotImg },
  { zipPath: 'docs/images/step-2-plugins-folder.jpg', url: step2PluginsFolderImg },
  { zipPath: 'docs/images/step-3-config-yaml.jpg', url: step3ConfigYamlImg },
  { zipPath: 'docs/images/step-4-auto-panel.jpg', url: step4AutoPanelImg },
  { zipPath: 'docs/images/step-5-player-flow.jpg', url: step5PlayerFlowImg },
];

export function buildReadmeContent(config: AppConfig): string {
  const inviteUrl = config.discordInvite || 'https://discord.gg/zscraft';
  const botToken = config.botToken || 'PASTE_YOUR_DISCORD_BOT_TOKEN_HERE';
  const roleId = config.roleToGiveOnWhitelist || '109283746591029387';
  const prefix = config.bedrockPrefix || '.';

  return `# SyncWhitelist — Paper 26.X Setup Guide (By ZSENPEX)

**SyncWhitelist** is a standalone **Paper 26.X** Discord verification and pre-login whitelist plugin (\`SyncWhitelist-Paper-26.2.jar\`). Unwhitelisted players are blocked at \`AsyncPlayerPreLoginEvent\` with your customizable Discord invite kick screen, and your verification panel automatically posts to Discord on every Paper server restart.

---

## Requirements

- **Server Software:** Paper **26.X** (Java **25**)
- **Discord Bot:** Application created in the [Discord Developer Portal](https://discord.com/developers/applications) with **Server Members Intent** enabled
- **Plugin File:** \`SyncWhitelist-Paper-26.2.jar\`

---

## Step-by-Step Visual Setup Guide

### Step 1 — Create Discord Bot & Enable Server Members Intent

![Step 1 - Create Discord Bot & Enable Intents](docs/images/step-1-discord-bot.jpg)

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and click **New Application**.
2. Go to the **Bot** tab, click **Reset Token**, and copy your **Bot Token**.
3. Scroll to **Privileged Gateway Intents** and enable **Server Members Intent**.
4. Open **OAuth2 -> URL Generator**:
   - **Scopes:** \`bot\` and \`applications.commands\`
   - **Bot Permissions:** \`Send Messages\`, \`Embed Links\`, \`Manage Roles\`
5. Open the generated URL to invite the bot to your Discord server.

---

### Step 2 — Upload \`SyncWhitelist-Paper-26.2.jar\` to \`paper/plugins/\`

![Step 2 - Upload SyncWhitelist-Paper-26.2.jar into paper/plugins](docs/images/step-2-plugins-folder.jpg)

1. Download \`SyncWhitelist-Paper-26.2.jar\`.
2. Upload and place the JAR into your Paper 26.X server's \`plugins/\` folder:
   \`\`\`text
   paper/plugins/SyncWhitelist-Paper-26.2.jar
   \`\`\`
3. Keep only this single \`SyncWhitelist\` JAR inside \`plugins/\` (requires **Java 25**).

---

### Step 3 — Configure \`plugins/SyncWhitelist/config.yml\`

![Step 3 - Edit plugins/SyncWhitelist/config.yml](docs/images/step-3-config-yaml.jpg)

1. Start your Paper 26.X server once to generate \`plugins/SyncWhitelist/config.yml\`.
2. Open \`plugins/SyncWhitelist/config.yml\` and enter your Discord credentials:

\`\`\`yaml
discord:
  token: "${botToken}"
  guild-id: "${config.guildId}"
  panel-channel-id: "${config.panelChannelId}"
  admin-log-channel-id: "${config.adminLogChannelId}"
  invite-url: "${inviteUrl}"
  role-to-give: "${roleId}"

  panel:
    title: "${config.panelTitle || 'ZS CRAFT - Whitelist Verification'}"
    description: "${config.panelDescription || 'Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account.'}"
    button-label: "📝 Whitelist Account"

gateway:
  enabled: ${config.enableProxyGateway}
  bedrock-prefix: "${prefix}"
  kick-screen:
    line1: "${config.kickMessageTitle}"
    line2: "${config.kickMessageSubtitle}"
    line3: "&8------------------------------------------------"
    line4: "${config.kickMessageInstructions}"
    line5: "&b&n${inviteUrl}&r"
    line6: "&8------------------------------------------------"
    line7: "${config.kickMessageFooter}"
\`\`\`

---

### Step 4 — Restart Paper 26.X & Auto-Post Verification Panel

![Step 4 - Paper 26.X Startup & Auto-Post Verification Panel](docs/images/step-4-auto-panel.jpg)

1. Restart your Paper 26.X server (or run \`/syncwhitelist reload\`).
2. Whenever \`discord.panel-channel-id\` is set, **SyncWhitelist automatically posts the verification embed and button to that Discord channel on every server restart**.
3. Staff can also manually re-send the verification panel at any time with:
   \`\`\`text
   /sendpanel
   \`\`\`

---

### Step 5 — Pre-Login Bouncer & Player Verification Flow

![Step 5 - Minecraft Pre-Login Kick Screen to Verified Entry](docs/images/step-5-player-flow.jpg)

1. When an unwhitelisted player tries to join, Paper intercepts \`AsyncPlayerPreLoginEvent\` and displays your configured Discord invite kick screen before they spawn.
2. The player joins your Discord server, clicks **📝 Whitelist Account** (or runs \`/whitelist\`), enters their username, and picks **Java** or **Bedrock** (Bedrock usernames automatically use \`${prefix}\`).
3. Their entry is immediately saved to \`plugins/SyncWhitelist/whitelist.json\` and they can join Paper 26.X right away.

---

## Paper 26.X In-Game & Console Commands

| Command | Description |
| :--- | :--- |
| \`/syncwhitelist whitelist add <player> [JAVA\\|BEDROCK]\` | Directly add a player to \`whitelist.json\` (aliases: \`/zscraft\`, \`/swl\`) |
| \`/syncwhitelist whitelist remove <player>\` | Remove a player from \`whitelist.json\` |
| \`/syncwhitelist whitelist check <player>\` | Check whether a username is currently whitelisted |
| \`/syncwhitelist whitelist list\` | List whitelisted players |
| \`/syncwhitelist reload\` | Hot-reload \`config.yml\` and \`whitelist.json\` without restarting |

---

## Building from Source

\`\`\`bash
cd paper
mvn clean package
\`\`\`

Compiled output is written to \`paper/target/SyncWhitelist-Paper-26.2.jar\` (Java 25, shaded JDA 5.2.1 & Gson 2.11.0).
`;
}

export async function generateProjectZip(config: AppConfig): Promise<Blob> {
  const zip = new JSZip();

  const paperFiles = getPaperFiles(config);

  zip.file('README.md', buildReadmeContent(config));

  for (const img of README_IMAGES) {
    try {
      const response = await fetch(img.url);
      if (response.ok) {
        const buffer = await response.arrayBuffer();
        zip.file(img.zipPath, buffer);
      }
    } catch {
      // Skip image if unavailable offline; markdown links remain clean relative paths
    }
  }

  for (const file of paperFiles) {
    zip.file(file.path, file.content);
  }

  return await zip.generateAsync({ type: 'blob' });
}
