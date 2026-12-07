# SyncWhitelist — Paper 26.X Setup Guide (By ZSENPEX)

**SyncWhitelist** is a standalone **Paper 26.X** Discord verification and pre-login whitelist plugin (`SyncWhitelist-Paper-26.2.jar`). Unwhitelisted players are blocked at `AsyncPlayerPreLoginEvent` with your customizable Discord invite kick screen, and your verification panel automatically posts to Discord on every Paper server restart.

---

## Requirements

- **Server Software:** Paper **26.X** (Java **25**)
- **Discord Bot:** Application created in the [Discord Developer Portal](https://discord.com/developers/applications) with **Server Members Intent** enabled
- **Plugin File:** `SyncWhitelist-Paper-26.2.jar`

---

## Step-by-Step Visual Setup Guide

### Step 1 — Create Discord Bot & Enable Server Members Intent

![Step 1 - Create Discord Bot & Enable Intents](docs/images/step-1-discord-bot.jpg)

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and click **New Application**.
2. Go to the **Bot** tab, click **Reset Token**, and copy your **Bot Token**.
3. Scroll to **Privileged Gateway Intents** and enable **Server Members Intent**.
4. Open **OAuth2 -> URL Generator**:
   - **Scopes:** `bot` and `applications.commands`
   - **Bot Permissions:** `Send Messages`, `Embed Links`, `Manage Roles`
5. Open the generated URL to invite the bot to your Discord server.

---

### Step 2 — Upload `SyncWhitelist-Paper-26.2.jar` to `paper/plugins/`

![Step 2 - Upload SyncWhitelist-Paper-26.2.jar into paper/plugins](docs/images/step-2-plugins-folder.jpg)

1. Download `SyncWhitelist-Paper-26.2.jar`.
2. Upload and place the JAR into your Paper 26.X server's `plugins/` folder:
   ```text
   paper/plugins/SyncWhitelist-Paper-26.2.jar
   ```
3. Keep only this single `SyncWhitelist` JAR inside `plugins/` (requires **Java 25**).

---

### Step 3 — Configure `plugins/SyncWhitelist/config.yml`

![Step 3 - Edit plugins/SyncWhitelist/config.yml](docs/images/step-3-config-yaml.jpg)

1. Start your Paper 26.X server once to generate `plugins/SyncWhitelist/config.yml`.
2. Open `plugins/SyncWhitelist/config.yml` and enter your Discord Bot Token, Server (Guild) ID, Panel Channel ID, Admin Log Channel ID, and Invite URL:

```yaml
discord:
  token: "PASTE_YOUR_DISCORD_BOT_TOKEN_HERE"
  guild-id: "109283746591029384"
  panel-channel-id: "109283746591029385"
  admin-log-channel-id: "109283746591029386"
  invite-url: "https://discord.gg/zscraft"
  role-to-give: "109283746591029387"

  panel:
    title: "ZS CRAFT - Whitelist Verification"
    description: "Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account."
    button-label: "📝 Whitelist Account"

gateway:
  enabled: true
  bedrock-prefix: "."
  kick-screen:
    line1: "&c&l[ ZS CRAFT NETWORK ]"
    line2: "&fYou are not whitelisted on this server!"
    line3: "&8------------------------------------------------"
    line4: "&eJoin our Discord server to whitelist yourself:"
    line5: "&b&nhttps://discord.gg/zscraft&r"
    line6: "&8------------------------------------------------"
    line7: "&aGo to &f#whitelist &aand click &f[Request Whitelist]&a!"
```

---

### Step 4 — Restart Paper 26.X & Auto-Post Verification Panel

![Step 4 - Paper 26.X Startup & Auto-Post Verification Panel](docs/images/step-4-auto-panel.jpg)

1. Restart your Paper 26.X server (or run `/syncwhitelist reload`).
2. Whenever `discord.panel-channel-id` is set, **SyncWhitelist automatically posts the verification embed and button to that Discord channel on every server restart**.
3. Staff can also manually re-send the verification panel at any time with:
   ```text
   /sendpanel
   ```

---

### Step 5 — Pre-Login Bouncer & Player Verification Flow

![Step 5 - Minecraft Pre-Login Kick Screen to Verified Entry](docs/images/step-5-player-flow.jpg)

1. When an unwhitelisted player tries to join, Paper intercepts `AsyncPlayerPreLoginEvent` and displays your configured Discord invite kick screen before they spawn.
2. The player joins your Discord server, clicks **📝 Whitelist Account** (or runs `/whitelist`), enters their username, and picks **Java** or **Bedrock** (Bedrock usernames automatically use your `bedrock-prefix`, e.g. `.AlexMobile`).
3. Their entry is immediately saved to `plugins/SyncWhitelist/whitelist.json` and they can join Paper 26.X right away.

---

## Paper 26.X In-Game & Console Commands

| Command | Description |
| :--- | :--- |
| `/syncwhitelist whitelist add <player> [JAVA\|BEDROCK]` | Directly add a player to `whitelist.json` (aliases: `/zscraft`, `/swl`) |
| `/syncwhitelist whitelist remove <player>` | Remove a player from `whitelist.json` |
| `/syncwhitelist whitelist check <player>` | Check whether a username is currently whitelisted |
| `/syncwhitelist whitelist list` | List whitelisted players |
| `/syncwhitelist reload` | Hot-reload `config.yml` and `whitelist.json` without restarting |

---

## Building from Source

```bash
cd paper
mvn clean package
```

Compiled output is written to `paper/target/SyncWhitelist-Paper-26.2.jar` (Java 25, shaded JDA 5.2.1 & Gson 2.11.0).
