import { CodeFile, AppConfig } from '../types';

export function getVelocityFiles(config: AppConfig): CodeFile[] {
  const inviteUrl = config.discordInvite || 'https://discord.gg/zscraft';

  return [
    {
      path: 'velocity/pom.xml',
      name: 'pom.xml',
      language: 'xml',
      project: 'velocity',
      description: 'Maven build configuration for SyncWhitelist Velocity Gateway Plugin with JDA 5.2.1, Adventure API, and Gson.',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.zscraft</groupId>
    <artifactId>SyncWhitelist</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>

    <name>SyncWhitelist</name>
    <description>Pure Velocity Gateway Whitelist &amp; Discord Bouncer by ZSENPEX</description>

    <properties>
        <java.version>17</java.version>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <velocity.version>3.3.0-SNAPSHOT</velocity.version>
        <jda.version>5.2.1</jda.version>
    </properties>

    <repositories>
        <repository>
            <id>papermc</id>
            <url>https://repo.papermc.io/repository/maven-public/</url>
        </repository>
        <repository>
            <id>dv8tion</id>
            <name>m2-dv8tion</name>
            <url>https://m2.dv8tion.net/releases</url>
        </repository>
    </repositories>

    <dependencies>
        <!-- Velocity Proxy API -->
        <dependency>
            <groupId>com.velocitypowered</groupId>
            <artifactId>velocity-api</artifactId>
            <version>\${velocity.version}</version>
            <scope>provided</scope>
        </dependency>

        <!-- Discord JDA 5.2.1 -->
        <dependency>
            <groupId>net.dv8tion</groupId>
            <artifactId>JDA</artifactId>
            <version>\${jda.version}</version>
            <exclusions>
                <exclusion>
                    <groupId>club.minnced</groupId>
                    <artifactId>opus-java</artifactId>
                </exclusion>
                <exclusion>
                    <groupId>org.slf4j</groupId>
                    <artifactId>slf4j-api</artifactId>
                </exclusion>
            </exclusions>
        </dependency>

        <!-- Adventure Text MiniMessage (included with Velocity) -->
        <dependency>
            <groupId>net.kyori</groupId>
            <artifactId>adventure-text-minimessage</artifactId>
            <version>4.17.0</version>
            <scope>provided</scope>
        </dependency>

        <!-- Gson for JSON Whitelist Storage -->
        <dependency>
            <groupId>com.google.code.gson</groupId>
            <artifactId>gson</artifactId>
            <version>2.10.1</version>
            <scope>provided</scope>
        </dependency>

        <!-- SnakeYAML for Config Reading -->
        <dependency>
            <groupId>org.yaml</groupId>
            <artifactId>snakeyaml</artifactId>
            <version>2.2</version>
        </dependency>
    </dependencies>

    <build>
        <finalName>SyncWhitelist</finalName>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.13.0</version>
                <configuration>
                    <release>\${java.version}</release>
                </configuration>
            </plugin>

            <!-- Shade JDA and SnakeYAML into the plugin JAR -->
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-shade-plugin</artifactId>
                <version>3.6.2</version>
                <executions>
                    <execution>
                        <phase>package</phase>
                        <goals>
                            <goal>shade</goal>
                        </goals>
                        <configuration>
                            <createDependencyReducedPom>false</createDependencyReducedPom>
                            <filters>
                                <filter>
                                    <artifact>*:*</artifact>
                                    <excludes>
                                        <exclude>META-INF/*.SF</exclude>
                                        <exclude>META-INF/*.DSA</exclude>
                                        <exclude>META-INF/*.RSA</exclude>
                                    </excludes>
                                </filter>
                            </filters>
                            <relocations>
                                <relocation>
                                    <pattern>net.dv8tion.jda</pattern>
                                    <shadedPattern>com.zscraft.libs.jda</shadedPattern>
                                </relocation>
                                <relocation>
                                    <pattern>org.yaml.snakeyaml</pattern>
                                    <shadedPattern>com.zscraft.libs.snakeyaml</shadedPattern>
                                </relocation>
                            </relocations>
                        </configuration>
                    </execution>
                </executions>
            </plugin>
        </plugins>
    </build>
</project>`
    },
    {
      path: 'velocity/src/main/resources/velocity-plugin.json',
      name: 'velocity-plugin.json',
      language: 'json',
      project: 'velocity',
      description: 'Velocity plugin registration descriptor with ID zscraft and Author ZSENPEX.',
      content: `{
  "id": "zscraft",
  "name": "SyncWhitelist",
  "version": "1.0.0",
  "description": "Pure Velocity Gateway Whitelist & Discord Bouncer by ZSENPEX",
  "authors": ["ZSENPEX"],
  "main": "com.zscraft.velocity.ZSCraftVelocity"
}`
    },
    {
      path: 'velocity/src/main/resources/config.yml',
      name: 'config.yml',
      language: 'yaml',
      project: 'velocity',
      description: 'Streamlined configuration: Discord Bot, auto-panel on restart, Discord Invite Link, and Kick Screen lines.',
      content: `# ===================================================================
#  SyncWhitelist - Pure Velocity Gateway Whitelist Configuration
#  Author & Maker: ZSENPEX
#
#  HOW IT WORKS:
#  1. Unwhitelisted players are kicked directly at the Velocity proxy!
#  2. They NEVER reach your backend Paper servers.
#  3. ZERO plugins needed on your backend Paper servers.
# ===================================================================

# Discord Bot Credentials
discord:
  # Paste your Discord Bot Token from the Discord Developer Portal
  token: "${config.botToken || 'PASTE_YOUR_DISCORD_BOT_TOKEN_HERE'}"

  # Your Discord Server (Guild) ID
  guild-id: "${config.guildId || '109283746591029384'}"

  # Channel where the interactive verification button will be auto-sent on restart (and via /sendpanel)
  panel-channel-id: "${config.panelChannelId || '109283746591029385'}"

  # Channel where staff can monitor whitelist activity and audit logs
  admin-log-channel-id: "${config.adminLogChannelId || '109283746591029386'}"

  # Public Discord Invite Link shown to unwhitelisted players on their kick screen
  invite-url: "${inviteUrl}"

  # Optional Discord Role ID given automatically when a player whitelists
  role-to-give: "${config.roleToGiveOnWhitelist || '109283746591029387'}"

  # Discord Whitelist Panel appearance
  panel:
    title: "${config.panelTitle || 'ZS CRAFT - Whitelist Verification'}"
    description: "${config.panelDescription || 'Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account.'}"
    button-label: "📝 Whitelist Account"

# Velocity Gateway Bouncer Settings
gateway:
  # Enable the gateway whitelist bouncer (true = stop unwhitelisted players at proxy)
  enabled: ${config.enableProxyGateway}

  # Prefix for Bedrock (Geyser/Floodgate) players (default: '.')
  bedrock-prefix: "${config.bedrockPrefix || '.'}"

  # Disconnect / Kick Screen displayed in Minecraft when an unwhitelisted player joins.
  # Supports standard color codes (&c, &e, &a, &b, &f, &l, etc.) or Adventure MiniMessage.
  kick-screen:
    line1: "${config.kickMessageTitle || '&c&l[ ZS CRAFT NETWORK ]'}"
    line2: "${config.kickMessageSubtitle || '&fYou are not whitelisted on this server!'}"
    line3: "&8------------------------------------------------"
    line4: "${config.kickMessageInstructions || '&eJoin our Discord server to whitelist yourself:'}"
    line5: "&b&n${inviteUrl}&r"
    line6: "&8------------------------------------------------"
    line7: "${config.kickMessageFooter || '&aGo to &f#whitelist &aand click &f[Request Whitelist]&a!'}"
`
    },
    {
      path: 'velocity/src/main/java/com/zscraft/velocity/ZSCraftVelocity.java',
      name: 'ZSCraftVelocity.java',
      language: 'java',
      project: 'velocity',
      description: 'Main Velocity plugin class by ZSENPEX: initializes WhitelistStorage, GatewayLoginListener, and Discord Bot.',
      content: `package com.zscraft.velocity;

import com.google.inject.Inject;
import com.velocitypowered.api.event.Subscribe;
import com.velocitypowered.api.event.proxy.ProxyInitializeEvent;
import com.velocitypowered.api.event.proxy.ProxyShutdownEvent;
import com.velocitypowered.api.plugin.Plugin;
import com.velocitypowered.api.plugin.annotation.DataDirectory;
import com.velocitypowered.api.proxy.ProxyServer;
import com.zscraft.velocity.command.ZSCraftCommand;
import com.zscraft.velocity.discord.DiscordBotManager;
import com.zscraft.velocity.listener.GatewayLoginListener;
import com.zscraft.velocity.storage.WhitelistStorage;
import org.slf4j.Logger;
import org.yaml.snakeyaml.Yaml;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collections;
import java.util.Map;

@Plugin(
    id = "zscraft",
    name = "SyncWhitelist",
    version = "1.0.0",
    description = "Pure Velocity Gateway Whitelist & Discord Bouncer by ZSENPEX",
    authors = {"ZSENPEX"}
)
public class ZSCraftVelocity {

    private final ProxyServer proxy;
    private final Logger logger;
    private final Path dataDirectory;

    private WhitelistStorage whitelistStorage;
    private DiscordBotManager discordBotManager;
    private GatewayLoginListener gatewayListener;
    private Map<String, Object> configMap;

    @Inject
    public ZSCraftVelocity(ProxyServer proxy, Logger logger, @DataDirectory Path dataDirectory) {
        this.proxy = proxy;
        this.logger = logger;
        this.dataDirectory = dataDirectory;
    }

    @Subscribe
    public void onProxyInitialization(ProxyInitializeEvent event) {
        logger.info("====================================================================");
        logger.info("          SyncWhitelist - Velocity Gateway (By ZSENPEX)            ");
        logger.info("  Architecture: Single Proxy Gateway (0 Backend Plugins Needed!)   ");
        logger.info("====================================================================");

        loadConfiguration();

        whitelistStorage = new WhitelistStorage(dataDirectory, logger);
        whitelistStorage.load();
        logger.info("[SyncWhitelist] Loaded {} whitelisted player(s) from whitelist.json.", whitelistStorage.size());

        gatewayListener = new GatewayLoginListener(this, whitelistStorage, logger);
        proxy.getEventManager().register(this, gatewayListener);
        logger.info("[SyncWhitelist] Registered Gateway Login Listener: unwhitelisted players will see Discord kick screen.");

        ZSCraftCommand cmd = new ZSCraftCommand(this, whitelistStorage, logger);
        proxy.getCommandManager().register(
                proxy.getCommandManager().metaBuilder("syncwhitelist").aliases("zscraft", "swl").build(),
                cmd
        );
        logger.info("[SyncWhitelist] Registered /syncwhitelist (aliases: /zscraft, /swl) command.");

        String botToken = getStringConfig("discord.token", "");
        if (botToken.isEmpty() || botToken.contains("PASTE_YOUR_DISCORD")) {
            logger.warn("[SyncWhitelist] Discord Bot Token not set in config.yml! Bot features disabled until configured.");
        } else {
            discordBotManager = new DiscordBotManager(this, whitelistStorage, logger);
            Thread botThread = new Thread(() -> discordBotManager.start(), "SyncWhitelist-DiscordBot");
            botThread.setDaemon(true);
            botThread.start();
        }

        logger.info("[SyncWhitelist] Plugin initialization complete! Paper servers are safely protected behind Velocity.");
    }

    @Subscribe
    public void onProxyShutdown(ProxyShutdownEvent event) {
        logger.info("[SyncWhitelist] Shutting down SyncWhitelist Gateway...");
        if (discordBotManager != null) {
            discordBotManager.shutdown();
        }
        if (whitelistStorage != null) {
            whitelistStorage.save();
        }
        logger.info("[SyncWhitelist] Shutdown complete. Goodbye!");
    }

    public void loadConfiguration() {
        try {
            if (!Files.exists(dataDirectory)) {
                Files.createDirectories(dataDirectory);
            }
            Path configFile = dataDirectory.resolve("config.yml");
            if (!Files.exists(configFile)) {
                try (InputStream in = getClass().getResourceAsStream("/config.yml")) {
                    if (in != null) {
                        Files.copy(in, configFile);
                        logger.info("[SyncWhitelist] Created default config.yml");
                    }
                }
            }
            Yaml yaml = new Yaml();
            try (InputStream in = Files.newInputStream(configFile)) {
                configMap = yaml.load(in);
            }
            if (configMap == null) {
                configMap = Collections.emptyMap();
            }
        } catch (Exception e) {
            logger.error("[SyncWhitelist] Failed to load config.yml: {}", e.getMessage());
            configMap = Collections.emptyMap();
        }
    }

    public Object getConfigValue(String path) {
        if (configMap == null) return null;
        String[] parts = path.split("\\\\.");
        Object current = configMap;
        for (String part : parts) {
            if (current instanceof Map) {
                current = ((Map<?, ?>) current).get(part);
            } else {
                return null;
            }
        }
        return current;
    }

    public String getStringConfig(String path, String def) {
        Object val = getConfigValue(path);
        return val != null ? String.valueOf(val) : def;
    }

    public boolean getBooleanConfig(String path, boolean def) {
        Object val = getConfigValue(path);
        if (val instanceof Boolean) return (Boolean) val;
        if (val != null) return Boolean.parseBoolean(String.valueOf(val));
        return def;
    }

    public ProxyServer getProxy() { return proxy; }
    public Logger getLogger() { return logger; }
    public Path getDataDirectory() { return dataDirectory; }
    public WhitelistStorage getWhitelistStorage() { return whitelistStorage; }
    public DiscordBotManager getDiscordBotManager() { return discordBotManager; }
}
`
    },
    {
      path: 'velocity/src/main/java/com/zscraft/velocity/listener/GatewayLoginListener.java',
      name: 'GatewayLoginListener.java',
      language: 'java',
      project: 'velocity',
      description: 'The core Bouncer: intercepts unwhitelisted players at Velocity and renders the formatted Discord invite kick screen.',
      content: `package com.zscraft.velocity.listener;

import com.velocitypowered.api.event.ResultedEvent;
import com.velocitypowered.api.event.Subscribe;
import com.velocitypowered.api.event.connection.LoginEvent;
import com.zscraft.velocity.ZSCraftVelocity;
import com.zscraft.velocity.storage.WhitelistStorage;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.event.ClickEvent;
import net.kyori.adventure.text.serializer.legacy.LegacyComponentSerializer;
import org.slf4j.Logger;

public class GatewayLoginListener {

    private final ZSCraftVelocity plugin;
    private final WhitelistStorage whitelist;
    private final Logger logger;

    public GatewayLoginListener(ZSCraftVelocity plugin, WhitelistStorage whitelist, Logger logger) {
        this.plugin = plugin;
        this.whitelist = whitelist;
        this.logger = logger;
    }

    @Subscribe
    public void onLogin(LoginEvent event) {
        boolean gatewayEnabled = plugin.getBooleanConfig("gateway.enabled", true);
        if (!gatewayEnabled) {
            return;
        }

        String username = event.getPlayer().getUsername();

        if (whitelist.isWhitelisted(username)) {
            logger.info("[SyncWhitelist Gateway] ALLOWED whitelisted player '{}' ({}) -> Routing to lobby.",
                    username, event.getPlayer().getUniqueId());
            event.setResult(ResultedEvent.ComponentResult.allowed());
            return;
        }

        logger.warn("[SyncWhitelist Gateway] BLOCKED unwhitelisted player '{}' from reaching Paper servers.", username);
        Component kickMessage = buildKickMessage();
        event.setResult(ResultedEvent.ComponentResult.denied(kickMessage));
    }

    private Component buildKickMessage() {
        String inviteUrl = plugin.getStringConfig("discord.invite-url", "https://discord.gg/zscraft");

        String line1 = plugin.getStringConfig("gateway.kick-screen.line1", "&c&l[ ZS CRAFT NETWORK ]");
        String line2 = plugin.getStringConfig("gateway.kick-screen.line2", "&fYou are not whitelisted on this server!");
        String line3 = plugin.getStringConfig("gateway.kick-screen.line3", "&8------------------------------------------------");
        String line4 = plugin.getStringConfig("gateway.kick-screen.line4", "&eJoin our Discord server to whitelist yourself:");
        String line5 = plugin.getStringConfig("gateway.kick-screen.line5", "&b&n" + inviteUrl + "&r");
        String line6 = plugin.getStringConfig("gateway.kick-screen.line6", "&8------------------------------------------------");
        String line7 = plugin.getStringConfig("gateway.kick-screen.line7", "&aGo to &f#whitelist &aand click &f[Request Whitelist]&a!");

        LegacyComponentSerializer serializer = LegacyComponentSerializer.legacyAmpersand();

        return Component.empty()
                .append(serializer.deserialize(line1))
                .append(Component.newline())
                .append(serializer.deserialize(line2))
                .append(Component.newline())
                .append(serializer.deserialize(line3))
                .append(Component.newline())
                .append(serializer.deserialize(line4))
                .append(Component.newline())
                .append(serializer.deserialize(line5)
                        .clickEvent(ClickEvent.openUrl(inviteUrl)))
                .append(Component.newline())
                .append(serializer.deserialize(line6))
                .append(Component.newline())
                .append(serializer.deserialize(line7));
    }
}
`
    },
    {
      path: 'velocity/src/main/java/com/zscraft/velocity/storage/WhitelistStorage.java',
      name: 'WhitelistStorage.java',
      language: 'java',
      project: 'velocity',
      description: 'Thread-safe JSON whitelist manager stored locally on Velocity in plugins/zscraft/whitelist.json.',
      content: `package com.zscraft.velocity.storage;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.reflect.TypeToken;
import org.slf4j.Logger;

import java.io.Reader;
import java.io.Writer;
import java.lang.reflect.Type;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class WhitelistStorage {

    public static class Entry {
        public String username;
        public String discordId;
        public String discordTag;
        public String platform;
        public long addedAt;

        public Entry() {}

        public Entry(String username, String discordId, String discordTag, String platform) {
            this.username = username;
            this.discordId = discordId;
            this.discordTag = discordTag;
            this.platform = platform;
            this.addedAt = System.currentTimeMillis();
        }
    }

    private final Path storageFile;
    private final Logger logger;
    private final Gson gson;
    private final Map<String, Entry> entries = new ConcurrentHashMap<>();

    public WhitelistStorage(Path dataDirectory, Logger logger) {
        this.storageFile = dataDirectory.resolve("whitelist.json");
        this.logger = logger;
        this.gson = new GsonBuilder().setPrettyPrinting().create();
    }

    public synchronized void load() {
        entries.clear();
        if (!Files.exists(storageFile)) {
            save();
            return;
        }

        try (Reader reader = Files.newBufferedReader(storageFile)) {
            Type listType = new TypeToken<List<Entry>>() {}.getType();
            List<Entry> list = gson.fromJson(reader, listType);
            if (list != null) {
                for (Entry entry : list) {
                    if (entry.username != null) {
                        entries.put(entry.username.toLowerCase(Locale.ROOT), entry);
                    }
                }
            }
        } catch (Exception e) {
            logger.error("[SyncWhitelist] Failed to read whitelist.json: {}", e.getMessage());
        }
    }

    public synchronized void save() {
        try {
            if (!Files.exists(storageFile.getParent())) {
                Files.createDirectories(storageFile.getParent());
            }
            try (Writer writer = Files.newBufferedWriter(storageFile)) {
                List<Entry> list = new ArrayList<>(entries.values());
                gson.toJson(list, writer);
            }
        } catch (Exception e) {
            logger.error("[SyncWhitelist] Failed to save whitelist.json: {}", e.getMessage());
        }
    }

    public boolean isWhitelisted(String username) {
        if (username == null) return false;
        return entries.containsKey(username.toLowerCase(Locale.ROOT));
    }

    public boolean addPlayer(String username, String discordId, String tag, String platform) {
        if (username == null || username.trim().isEmpty()) return false;
        String cleanName = username.trim();
        Entry entry = new Entry(cleanName, discordId, tag, platform);
        entries.put(cleanName.toLowerCase(Locale.ROOT), entry);
        save();
        return true;
    }

    public boolean removePlayer(String username) {
        if (username == null) return false;
        Entry removed = entries.remove(username.toLowerCase(Locale.ROOT));
        if (removed != null) {
            save();
            return true;
        }
        return false;
    }

    public int size() {
        return entries.size();
    }

    public Collection<Entry> getAllEntries() {
        return Collections.unmodifiableCollection(entries.values());
    }

    public Entry getEntry(String username) {
        if (username == null) return null;
        return entries.get(username.toLowerCase(Locale.ROOT));
    }
}
`
    },
    {
      path: 'velocity/src/main/java/com/zscraft/velocity/discord/DiscordBotManager.java',
      name: 'DiscordBotManager.java',
      language: 'java',
      project: 'velocity',
      description: 'JDA 5.2.1 Discord Bot: auto-sends verification panel on restart, handles button modal, slash commands, and audit logs.',
      content: `package com.zscraft.velocity.discord;

import com.zscraft.velocity.ZSCraftVelocity;
import com.zscraft.velocity.storage.WhitelistStorage;
import net.dv8tion.jda.api.EmbedBuilder;
import net.dv8tion.jda.api.JDA;
import net.dv8tion.jda.api.JDABuilder;
import net.dv8tion.jda.api.entities.Guild;
import net.dv8tion.jda.api.entities.Role;
import net.dv8tion.jda.api.entities.channel.concrete.TextChannel;
import net.dv8tion.jda.api.events.interaction.ModalInteractionEvent;
import net.dv8tion.jda.api.events.interaction.command.SlashCommandInteractionEvent;
import net.dv8tion.jda.api.events.interaction.component.ButtonInteractionEvent;
import net.dv8tion.jda.api.hooks.ListenerAdapter;
import net.dv8tion.jda.api.interactions.commands.OptionType;
import net.dv8tion.jda.api.interactions.commands.build.Commands;
import net.dv8tion.jda.api.interactions.commands.build.OptionData;
import net.dv8tion.jda.api.interactions.components.buttons.Button;
import net.dv8tion.jda.api.interactions.components.text.TextInput;
import net.dv8tion.jda.api.interactions.components.text.TextInputStyle;
import net.dv8tion.jda.api.interactions.modals.Modal;
import net.dv8tion.jda.api.requests.GatewayIntent;
import org.jetbrains.annotations.NotNull;
import org.slf4j.Logger;

import java.awt.Color;
import java.time.Instant;
import java.util.function.BiConsumer;

public class DiscordBotManager extends ListenerAdapter {

    private final ZSCraftVelocity plugin;
    private final WhitelistStorage whitelist;
    private final Logger logger;
    private volatile JDA jda;

    public DiscordBotManager(ZSCraftVelocity plugin, WhitelistStorage whitelist, Logger logger) {
        this.plugin = plugin;
        this.whitelist = whitelist;
        this.logger = logger;
    }

    public void start() {
        String token = plugin.getStringConfig("discord.token", "");
        try {
            jda = JDABuilder.createDefault(token)
                    .enableIntents(GatewayIntent.GUILD_MEMBERS)
                    .addEventListeners(this)
                    .build();

            jda.awaitReady();
            logger.info("[SyncWhitelist Bot] Logged into Discord as {}#{}",
                    jda.getSelfUser().getName(), jda.getSelfUser().getDiscriminator());

            String guildId = plugin.getStringConfig("discord.guild-id", "");
            Guild guild = jda.getGuildById(guildId);
            if (guild != null) {
                guild.updateCommands().addCommands(
                        Commands.slash("sendpanel", "Sends the interactive Whitelist Panel embed to this channel."),
                        Commands.slash("whitelist", "Directly whitelist your Minecraft account")
                                .addOption(OptionType.STRING, "username", "Your Minecraft username", true)
                                .addOptions(new OptionData(OptionType.STRING, "platform", "Java or Bedrock edition", true)
                                        .addChoice("Java Edition", "JAVA")
                                        .addChoice("Bedrock Edition", "BEDROCK"))
                ).queue();
                logger.info("[SyncWhitelist Bot] Slash commands registered in Guild: {}", guild.getName());

                // Auto-send Whitelist Panel on every server restart/startup
                String panelChannelId = plugin.getStringConfig("discord.panel-channel-id", "");
                if (panelChannelId != null && !panelChannelId.trim().isEmpty() && !panelChannelId.contains("PASTE")) {
                    TextChannel panelChannel = guild.getTextChannelById(panelChannelId);
                    if (panelChannel == null) {
                        panelChannel = jda.getTextChannelById(panelChannelId);
                    }
                    if (panelChannel != null) {
                        sendPanelToChannel(panelChannel);
                        logger.info("[SyncWhitelist Bot] Verification panel automatically sent to #{} ({}) on server restart!",
                                panelChannel.getName(), panelChannelId);
                    }
                }
            }
        } catch (Exception e) {
            logger.error("[SyncWhitelist Bot] Failed to initialize Discord Bot: {}", e.getMessage());
        }
    }

    public void shutdown() {
        if (jda != null) {
            jda.shutdown();
        }
    }

    @Override
    public void onSlashCommandInteraction(@NotNull SlashCommandInteractionEvent event) {
        if (event.getName().equals("sendpanel")) {
            sendPanelEmbed(event);
        } else if (event.getName().equals("whitelist")) {
            handleSlashWhitelist(event);
        }
    }

    public void sendPanelToChannel(TextChannel channel) {
        if (channel == null) return;
        String title = plugin.getStringConfig("discord.panel.title", "ZS CRAFT - Whitelist Verification");
        String desc = plugin.getStringConfig("discord.panel.description", "Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account.");
        String buttonText = plugin.getStringConfig("discord.panel.button-label", "📝 Whitelist Account");

        EmbedBuilder eb = new EmbedBuilder()
                .setTitle(title)
                .setDescription(desc + "\\n\\n" +
                        "**Features:**\\n" +
                        "• Instant automated whitelist access\\n" +
                        "• Java & Bedrock (Geyser/Floodgate) support\\n" +
                        "• No manual staff approval needed")
                .setColor(new Color(0x5865F2))
                .setThumbnail(channel.getGuild() != null ? channel.getGuild().getIconUrl() : null)
                .setFooter("SyncWhitelist Gateway • Maker: ZSENPEX", null)
                .setTimestamp(Instant.now());

        channel.sendMessageEmbeds(eb.build())
                .addActionRow(Button.primary("zscraft_open_modal", buttonText))
                .queue();
    }

    private void sendPanelEmbed(SlashCommandInteractionEvent event) {
        String title = plugin.getStringConfig("discord.panel.title", "ZS CRAFT - Whitelist Verification");
        String desc = plugin.getStringConfig("discord.panel.description", "Click the button below to whitelist your Minecraft account.");
        String buttonText = plugin.getStringConfig("discord.panel.button-label", "📝 Whitelist Account");

        EmbedBuilder eb = new EmbedBuilder()
                .setTitle(title)
                .setDescription(desc + "\\n\\n" +
                        "**Features:**\\n" +
                        "• Instant automated whitelist access\\n" +
                        "• Java & Bedrock (Geyser/Floodgate) support\\n" +
                        "• No manual staff approval needed")
                .setColor(new Color(0x5865F2))
                .setThumbnail(event.getGuild() != null ? event.getGuild().getIconUrl() : null)
                .setFooter("SyncWhitelist Gateway • Maker: ZSENPEX", null)
                .setTimestamp(Instant.now());

        event.replyEmbeds(eb.build())
                .addActionRow(Button.primary("zscraft_open_modal", buttonText))
                .queue();
    }

    @Override
    public void onButtonInteraction(@NotNull ButtonInteractionEvent event) {
        if (event.getComponentId().equals("zscraft_open_modal")) {
            TextInput usernameInput = TextInput.create("mc_username", "Minecraft Username", TextInputStyle.SHORT)
                    .setPlaceholder("e.g. Notch or Steve")
                    .setMinLength(3)
                    .setMaxLength(16)
                    .setRequired(true)
                    .build();

            TextInput platformInput = TextInput.create("mc_platform", "Edition (JAVA or BEDROCK)", TextInputStyle.SHORT)
                    .setPlaceholder("Type JAVA or BEDROCK")
                    .setMinLength(4)
                    .setMaxLength(7)
                    .setRequired(true)
                    .build();

            Modal modal = Modal.create("zscraft_modal", "Whitelist Your Minecraft Account")
                    .addActionRow(usernameInput)
                    .addActionRow(platformInput)
                    .build();

            event.replyModal(modal).queue();
        }
    }

    @Override
    public void onModalInteraction(@NotNull ModalInteractionEvent event) {
        if (!event.getModalId().equals("zscraft_modal")) return;

        String rawUsername = event.getValue("mc_username") != null ? event.getValue("mc_username").getAsString().trim() : "";
        String rawPlatform = event.getValue("mc_platform") != null ? event.getValue("mc_platform").getAsString().trim().toUpperCase() : "JAVA";

        String platform = rawPlatform.contains("BED") ? "BEDROCK" : "JAVA";
        String bedrockPrefix = plugin.getStringConfig("gateway.bedrock-prefix", ".");
        String finalName = platform.equals("BEDROCK") && !rawUsername.startsWith(bedrockPrefix)
                ? bedrockPrefix + rawUsername
                : rawUsername;

        processWhitelist(event.getUser().getId(), event.getUser().getAsTag(), finalName, platform, (success, msg) -> {
            if (success) {
                assignWhitelistRole(event.getGuild(), event.getUser().getId());
                event.reply("✅ **Success!** Your account **" + finalName + "** (" + platform + ") is now whitelisted!\\n" +
                        "You can launch Minecraft and connect to the server right now!").setEphemeral(true).queue();
                sendAuditLog(finalName, platform, event.getUser().getAsTag(), event.getUser().getId());
            } else {
                event.reply("❌ " + msg).setEphemeral(true).queue();
            }
        });
    }

    private void handleSlashWhitelist(SlashCommandInteractionEvent event) {
        String username = event.getOption("username") != null ? event.getOption("username").getAsString().trim() : "";
        String platform = event.getOption("platform") != null ? event.getOption("platform").getAsString().toUpperCase() : "JAVA";

        String bedrockPrefix = plugin.getStringConfig("gateway.bedrock-prefix", ".");
        String finalName = platform.equals("BEDROCK") && !username.startsWith(bedrockPrefix)
                ? bedrockPrefix + username
                : username;

        processWhitelist(event.getUser().getId(), event.getUser().getAsTag(), finalName, platform, (success, msg) -> {
            if (success) {
                assignWhitelistRole(event.getGuild(), event.getUser().getId());
                event.reply("✅ Whitelisted **" + finalName + "**! You can join the server now.").setEphemeral(true).queue();
                sendAuditLog(finalName, platform, event.getUser().getAsTag(), event.getUser().getId());
            } else {
                event.reply("❌ " + msg).setEphemeral(true).queue();
            }
        });
    }

    private void processWhitelist(String discordId, String tag, String username, String platform, BiConsumer<Boolean, String> callback) {
        if (whitelist.isWhitelisted(username)) {
            callback.accept(false, "The username **" + username + "** is already whitelisted!");
            return;
        }

        whitelist.addPlayer(username, discordId, tag, platform);
        logger.info("[SyncWhitelist Bot] Whitelisted '{}' ({}) via Discord user {}", username, platform, tag);
        callback.accept(true, "OK");
    }

    private void assignWhitelistRole(Guild guild, String userId) {
        if (guild == null) return;
        String roleId = plugin.getStringConfig("discord.role-to-give", "");
        if (roleId.isEmpty()) return;

        Role role = guild.getRoleById(roleId);
        if (role != null) {
            guild.retrieveMemberById(userId).queue(member -> guild.addRoleToMember(member, role).queue(), err -> {});
        }
    }

    private void sendAuditLog(String mcUser, String platform, String discordTag, String discordId) {
        String logChannelId = plugin.getStringConfig("discord.admin-log-channel-id", "");
        if (logChannelId.isEmpty() || jda == null) return;

        TextChannel channel = jda.getTextChannelById(logChannelId);
        if (channel != null) {
            EmbedBuilder eb = new EmbedBuilder()
                    .setTitle("🛡️ New Player Whitelisted at Gateway")
                    .addField("Minecraft Player", "**" + mcUser + "**", true)
                    .addField("Platform", platform, true)
                    .addField("Discord Account", discordTag + " (<@" + discordId + ">)", false)
                    .setColor(new Color(0x2ECC71))
                    .setFooter("SyncWhitelist Velocity Gateway", null)
                    .setTimestamp(Instant.now());
            channel.sendMessageEmbeds(eb.build()).queue();
        }
    }
}
`
    },
    {
      path: 'velocity/src/main/java/com/zscraft/velocity/command/ZSCraftCommand.java',
      name: 'ZSCraftCommand.java',
      language: 'java',
      project: 'velocity',
      description: 'Velocity console and player command: /syncwhitelist (or /zscraft) whitelist add/remove/list/check and reload.',
      content: `package com.zscraft.velocity.command;

import com.velocitypowered.api.command.SimpleCommand;
import com.zscraft.velocity.ZSCraftVelocity;
import com.zscraft.velocity.storage.WhitelistStorage;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.slf4j.Logger;

import java.util.Collection;

public class ZSCraftCommand implements SimpleCommand {

    private final ZSCraftVelocity plugin;
    private final WhitelistStorage whitelist;
    private final Logger logger;

    public ZSCraftCommand(ZSCraftVelocity plugin, WhitelistStorage whitelist, Logger logger) {
        this.plugin = plugin;
        this.whitelist = whitelist;
        this.logger = logger;
    }

    @Override
    public void execute(Invocation invocation) {
        String[] args = invocation.arguments();
        var source = invocation.source();

        if (args.length == 0) {
            source.sendMessage(Component.text("--- SyncWhitelist Velocity Gateway (By ZSENPEX) ---", NamedTextColor.GOLD));
            source.sendMessage(Component.text("/syncwhitelist reload - Reload configuration and whitelist.json", NamedTextColor.YELLOW));
            source.sendMessage(Component.text("/syncwhitelist whitelist add <player> [platform] - Add a player to whitelist", NamedTextColor.YELLOW));
            source.sendMessage(Component.text("/syncwhitelist whitelist remove <player> - Remove a player from whitelist", NamedTextColor.YELLOW));
            source.sendMessage(Component.text("/syncwhitelist whitelist check <player> - Check whitelist status", NamedTextColor.YELLOW));
            source.sendMessage(Component.text("/syncwhitelist whitelist list - View all whitelisted players", NamedTextColor.YELLOW));
            return;
        }

        if (args[0].equalsIgnoreCase("reload")) {
            plugin.loadConfiguration();
            whitelist.load();
            source.sendMessage(Component.text("[SyncWhitelist] Reloaded config.yml and whitelist.json successfully!", NamedTextColor.GREEN));
            return;
        }

        if (args[0].equalsIgnoreCase("whitelist")) {
            if (args.length < 2) {
                source.sendMessage(Component.text("Usage: /syncwhitelist whitelist <add|remove|check|list>", NamedTextColor.RED));
                return;
            }

            String sub = args[1].toLowerCase();
            if (sub.equals("add")) {
                if (args.length < 3) {
                    source.sendMessage(Component.text("Usage: /syncwhitelist whitelist add <player> [JAVA|BEDROCK]", NamedTextColor.RED));
                    return;
                }
                String name = args[2];
                String platform = args.length >= 4 ? args[3].toUpperCase() : "JAVA";
                whitelist.addPlayer(name, "CONSOLE", "ConsoleAdmin", platform);
                source.sendMessage(Component.text("[SyncWhitelist] Added " + name + " (" + platform + ") to whitelist!", NamedTextColor.GREEN));
                return;
            }

            if (sub.equals("remove")) {
                if (args.length < 3) {
                    source.sendMessage(Component.text("Usage: /syncwhitelist whitelist remove <player>", NamedTextColor.RED));
                    return;
                }
                String name = args[2];
                boolean removed = whitelist.removePlayer(name);
                if (removed) {
                    source.sendMessage(Component.text("[SyncWhitelist] Removed " + name + " from whitelist.", NamedTextColor.GREEN));
                } else {
                    source.sendMessage(Component.text("[SyncWhitelist] Player " + name + " was not in whitelist.", NamedTextColor.RED));
                }
                return;
            }

            if (sub.equals("check")) {
                if (args.length < 3) {
                    source.sendMessage(Component.text("Usage: /syncwhitelist whitelist check <player>", NamedTextColor.RED));
                    return;
                }
                String name = args[2];
                boolean isListed = whitelist.isWhitelisted(name);
                source.sendMessage(Component.text("[SyncWhitelist] " + name + " is " + (isListed ? "WHITELISTED (Allowed)" : "NOT WHITELISTED (Blocked)"), isListed ? NamedTextColor.GREEN : NamedTextColor.RED));
                return;
            }

            if (sub.equals("list")) {
                Collection<WhitelistStorage.Entry> all = whitelist.getAllEntries();
                source.sendMessage(Component.text("[SyncWhitelist] Total whitelisted players: " + all.size(), NamedTextColor.AQUA));
                StringBuilder sb = new StringBuilder();
                for (WhitelistStorage.Entry e : all) {
                    if (sb.length() > 0) sb.append(", ");
                    sb.append(e.username).append(" (").append(e.platform).append(")");
                }
                source.sendMessage(Component.text(sb.length() > 0 ? sb.toString() : "(none)", NamedTextColor.WHITE));
            }
        }
    }

    @Override
    public boolean hasPermission(Invocation invocation) {
        return invocation.source().hasPermission("zscraft.admin");
    }
}
`
    }
  ];
}

export function getPaperFiles(config: AppConfig): CodeFile[] {
  const inviteUrl = config.discordInvite || 'https://discord.gg/zscraft';

  return [
    {
      path: 'paper/pom.xml',
      name: 'pom.xml',
      language: 'xml',
      project: 'paper',
      description: 'Maven build configuration for Standalone Paper 26.2 SyncWhitelist Plugin (Java 25, paper-api 26.2.build.135-stable, shaded JDA 5.2.1).',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.zscraft</groupId>
    <artifactId>SyncWhitelist-Paper</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>

    <name>SyncWhitelist</name>
    <description>Standalone Paper 26.2 Gateway Whitelist &amp; Discord Bouncer by ZSENPEX</description>

    <properties>
        <java.version>25</java.version>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <paper.version>26.2.build.135-stable</paper.version>
        <jda.version>5.2.1</jda.version>
    </properties>

    <repositories>
        <repository>
            <id>papermc</id>
            <url>https://repo.papermc.io/repository/maven-public/</url>
        </repository>
        <repository>
            <id>dv8tion</id>
            <name>m2-dv8tion</name>
            <url>https://m2.dv8tion.net/releases</url>
        </repository>
    </repositories>

    <dependencies>
        <!-- Paper 26.2 API (includes Adventure API, Gson, SnakeYAML, SLF4J) -->
        <dependency>
            <groupId>io.papermc.paper</groupId>
            <artifactId>paper-api</artifactId>
            <version>\${paper.version}</version>
            <scope>provided</scope>
        </dependency>

        <!-- Discord JDA 5.2.1 -->
        <dependency>
            <groupId>net.dv8tion</groupId>
            <artifactId>JDA</artifactId>
            <version>\${jda.version}</version>
            <exclusions>
                <exclusion>
                    <groupId>club.minnced</groupId>
                    <artifactId>opus-java</artifactId>
                </exclusion>
                <exclusion>
                    <groupId>org.slf4j</groupId>
                    <artifactId>slf4j-api</artifactId>
                </exclusion>
            </exclusions>
        </dependency>
        <!-- Gson for JSON Whitelist Storage -->
        <dependency>
            <groupId>com.google.code.gson</groupId>
            <artifactId>gson</artifactId>
            <version>2.11.0</version>
        </dependency>
    </dependencies>

    <build>
        <finalName>SyncWhitelist-Paper-26.2</finalName>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.13.0</version>
                <configuration>
                    <release>\${java.version}</release>
                </configuration>
            </plugin>

            <!-- Shade JDA and Gson into the Paper 26.2 plugin JAR -->
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-shade-plugin</artifactId>
                <version>3.6.2</version>
                <executions>
                    <execution>
                        <phase>package</phase>
                        <goals>
                            <goal>shade</goal>
                        </goals>
                        <configuration>
                            <createDependencyReducedPom>false</createDependencyReducedPom>
                            <filters>
                                <filter>
                                    <artifact>*:*</artifact>
                                    <excludes>
                                        <exclude>META-INF/*.SF</exclude>
                                        <exclude>META-INF/*.DSA</exclude>
                                        <exclude>META-INF/*.RSA</exclude>
                                    </excludes>
                                </filter>
                            </filters>
                            <relocations>
                                <relocation>
                                    <pattern>net.dv8tion.jda</pattern>
                                    <shadedPattern>com.zscraft.libs.jda</shadedPattern>
                                </relocation>
                                <relocation>
                                    <pattern>com.google.gson</pattern>
                                    <shadedPattern>com.zscraft.libs.gson</shadedPattern>
                                </relocation>
                            </relocations>
                        </configuration>
                    </execution>
                </executions>
            </plugin>
        </plugins>
    </build>
</project>`
    },
    {
      path: 'paper/src/main/resources/plugin.yml',
      name: 'plugin.yml',
      language: 'yaml',
      project: 'paper',
      description: 'Paper 26.2 plugin descriptor with api-version: 26.2, /syncwhitelist command (aliases /zscraft, /swl), and permissions.',
      content: `name: SyncWhitelist
version: '1.0.0'
main: com.zscraft.paper.SyncWhitelistPaper
api-version: '26.2'
author: ZSENPEX
description: Standalone Paper 26.2 Gateway Whitelist & Discord Bouncer by ZSENPEX
commands:
  syncwhitelist:
    description: Manage SyncWhitelist whitelist and reload configuration
    usage: /syncwhitelist <reload|whitelist>
    aliases: [zscraft, swl]
    permission: zscraft.admin
permissions:
  zscraft.admin:
    description: Allows managing SyncWhitelist and reloading config
    default: op`
    },
    {
      path: 'paper/src/main/resources/config.yml',
      name: 'config.yml',
      language: 'yaml',
      project: 'paper',
      description: 'Exact same config.yml layout as Velocity: Discord Bot, auto-panel on restart, Invite URL, and 7-line Kick Screen.',
      content: `# ===================================================================
#  SyncWhitelist - Standalone Paper 26.2 Gateway Whitelist Config
#  Author & Maker: ZSENPEX
#
#  HOW IT WORKS:
#  1. Unwhitelisted players are kicked directly on pre-login!
#  2. Works standalone on Paper 26.2 — exact feature parity with Velocity.
#  3. Interactive Discord panel auto-sends on every server restart.
# ===================================================================

# Discord Bot Credentials
discord:
  # Paste your Discord Bot Token from the Discord Developer Portal
  token: "${config.botToken || 'PASTE_YOUR_DISCORD_BOT_TOKEN_HERE'}"

  # Your Discord Server (Guild) ID
  guild-id: "${config.guildId || '109283746591029384'}"

  # Channel where the interactive verification button will be auto-sent on restart (and via /sendpanel)
  panel-channel-id: "${config.panelChannelId || '109283746591029385'}"

  # Channel where staff can monitor whitelist activity and audit logs
  admin-log-channel-id: "${config.adminLogChannelId || '109283746591029386'}"

  # Public Discord Invite Link shown to unwhitelisted players on their kick screen
  invite-url: "${inviteUrl}"

  # Optional Discord Role ID given automatically when a player whitelists
  role-to-give: "${config.roleToGiveOnWhitelist || '109283746591029387'}"

  # Discord Whitelist Panel appearance
  panel:
    title: "${config.panelTitle || 'ZS CRAFT - Whitelist Verification'}"
    description: "${config.panelDescription || 'Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account.'}"
    button-label: "📝 Whitelist Account"

# Paper 26.2 Gateway Bouncer Settings
gateway:
  # Enable the gateway whitelist bouncer (true = block unwhitelisted players at pre-login)
  enabled: ${config.enableProxyGateway}

  # Prefix for Bedrock (Geyser/Floodgate) players (default: '.')
  bedrock-prefix: "${config.bedrockPrefix || '.'}"

  # Disconnect / Kick Screen displayed in Minecraft when an unwhitelisted player joins.
  # Supports standard color codes (&c, &e, &a, &b, &f, &l, etc.).
  kick-screen:
    line1: "${config.kickMessageTitle || '&c&l[ ZS CRAFT NETWORK ]'}"
    line2: "${config.kickMessageSubtitle || '&fYou are not whitelisted on this server!'}"
    line3: "&8------------------------------------------------"
    line4: "${config.kickMessageInstructions || '&eJoin our Discord server to whitelist yourself:'}"
    line5: "&b&n${inviteUrl}&r"
    line6: "&8------------------------------------------------"
    line7: "${config.kickMessageFooter || '&aGo to &f#whitelist &aand click &f[Request Whitelist]&a!'}"
`
    },
    {
      path: 'paper/src/main/java/com/zscraft/paper/SyncWhitelistPaper.java',
      name: 'SyncWhitelistPaper.java',
      language: 'java',
      project: 'paper',
      description: 'Main Paper 26.2 JavaPlugin class by ZSENPEX: initializes WhitelistStorage, GatewayPreLoginListener, /syncwhitelist, and async Discord Bot.',
      content: `package com.zscraft.paper;

import com.zscraft.paper.command.SyncWhitelistCommand;
import com.zscraft.paper.discord.DiscordBotManager;
import com.zscraft.paper.listener.GatewayPreLoginListener;
import com.zscraft.paper.storage.WhitelistStorage;
import org.bukkit.command.PluginCommand;
import org.bukkit.plugin.java.JavaPlugin;
import org.slf4j.Logger;

public class SyncWhitelistPaper extends JavaPlugin {

    private WhitelistStorage whitelistStorage;
    private DiscordBotManager discordBotManager;
    private GatewayPreLoginListener gatewayListener;

    @Override
    public void onEnable() {
        Logger logger = getSLF4JLogger();

        logger.info("====================================================================");
        logger.info("        SyncWhitelist - Paper 26.2 Gateway (By ZSENPEX)            ");
        logger.info("  Architecture: Standalone Paper 26.2 Pre-Login Discord Bouncer    ");
        logger.info("====================================================================");

        saveDefaultConfig();
        reloadConfig();

        whitelistStorage = new WhitelistStorage(getDataFolder().toPath(), logger);
        whitelistStorage.load();
        logger.info("[SyncWhitelist] Loaded {} whitelisted player(s) from whitelist.json.", whitelistStorage.size());

        gatewayListener = new GatewayPreLoginListener(this, whitelistStorage, logger);
        getServer().getPluginManager().registerEvents(gatewayListener, this);
        logger.info("[SyncWhitelist] Registered AsyncPlayerPreLoginEvent Gateway: unwhitelisted players will see Discord kick screen.");

        SyncWhitelistCommand commandExecutor = new SyncWhitelistCommand(this, whitelistStorage);
        PluginCommand command = getCommand("syncwhitelist");
        if (command != null) {
            command.setExecutor(commandExecutor);
            command.setTabCompleter(commandExecutor);
            logger.info("[SyncWhitelist] Registered /syncwhitelist (aliases: /zscraft, /swl) command.");
        } else {
            logger.warn("[SyncWhitelist] Could not register /syncwhitelist command in plugin.yml!");
        }

        String botToken = getStringConfig("discord.token", "");
        if (botToken.isEmpty() || botToken.contains("PASTE_YOUR_DISCORD")) {
            logger.warn("[SyncWhitelist] Discord Bot Token not set in config.yml! Bot features disabled until configured.");
        } else {
            discordBotManager = new DiscordBotManager(this, whitelistStorage, logger);
            Thread botThread = new Thread(() -> discordBotManager.start(), "SyncWhitelist-DiscordBot");
            botThread.setDaemon(true);
            botThread.start();
        }

        logger.info("[SyncWhitelist] Paper 26.2 initialization complete! Server is protected by SyncWhitelist.");
    }

    @Override
    public void onDisable() {
        Logger logger = getSLF4JLogger();
        logger.info("[SyncWhitelist] Shutting down SyncWhitelist Paper 26.2 Gateway...");
        if (discordBotManager != null) {
            discordBotManager.shutdown();
        }
        if (whitelistStorage != null) {
            whitelistStorage.save();
        }
        logger.info("[SyncWhitelist] Shutdown complete. Goodbye!");
    }

    public void reloadPluginConfig() {
        saveDefaultConfig();
        reloadConfig();
    }

    public String getStringConfig(String path, String def) {
        String val = getConfig().getString(path);
        return val != null ? val : def;
    }

    public boolean getBooleanConfig(String path, boolean def) {
        return getConfig().getBoolean(path, def);
    }

    public WhitelistStorage getWhitelistStorage() { return whitelistStorage; }
    public DiscordBotManager getDiscordBotManager() { return discordBotManager; }
}
`
    },
    {
      path: 'paper/src/main/java/com/zscraft/paper/listener/GatewayPreLoginListener.java',
      name: 'GatewayPreLoginListener.java',
      language: 'java',
      project: 'paper',
      description: 'Paper 26.2 AsyncPlayerPreLoginEvent bouncer: kicks unwhitelisted players before joining with formatted Discord kick screen.',
      content: `package com.zscraft.paper.listener;

import com.zscraft.paper.SyncWhitelistPaper;
import com.zscraft.paper.storage.WhitelistStorage;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.event.ClickEvent;
import net.kyori.adventure.text.serializer.legacy.LegacyComponentSerializer;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.player.AsyncPlayerPreLoginEvent;
import org.slf4j.Logger;

public class GatewayPreLoginListener implements Listener {

    private final SyncWhitelistPaper plugin;
    private final WhitelistStorage whitelist;
    private final Logger logger;

    public GatewayPreLoginListener(SyncWhitelistPaper plugin, WhitelistStorage whitelist, Logger logger) {
        this.plugin = plugin;
        this.whitelist = whitelist;
        this.logger = logger;
    }

    @EventHandler(priority = EventPriority.HIGHEST)
    public void onAsyncPlayerPreLogin(AsyncPlayerPreLoginEvent event) {
        boolean gatewayEnabled = plugin.getBooleanConfig("gateway.enabled", true);
        if (!gatewayEnabled) {
            return;
        }

        String username = event.getName();

        if (whitelist.isWhitelisted(username)) {
            logger.info("[SyncWhitelist Gateway] ALLOWED whitelisted player '{}' ({}) -> Joining Paper server.",
                    username, event.getUniqueId());
            event.allow();
            return;
        }

        logger.warn("[SyncWhitelist Gateway] BLOCKED unwhitelisted player '{}' from joining Paper server.", username);
        Component kickMessage = buildKickMessage();
        event.disallow(AsyncPlayerPreLoginEvent.Result.KICK_WHITELIST, kickMessage);
    }

    private Component buildKickMessage() {
        String inviteUrl = plugin.getStringConfig("discord.invite-url", "https://discord.gg/zscraft");

        String line1 = plugin.getStringConfig("gateway.kick-screen.line1", "&c&l[ ZS CRAFT NETWORK ]");
        String line2 = plugin.getStringConfig("gateway.kick-screen.line2", "&fYou are not whitelisted on this server!");
        String line3 = plugin.getStringConfig("gateway.kick-screen.line3", "&8------------------------------------------------");
        String line4 = plugin.getStringConfig("gateway.kick-screen.line4", "&eJoin our Discord server to whitelist yourself:");
        String line5 = plugin.getStringConfig("gateway.kick-screen.line5", "&b&n" + inviteUrl + "&r");
        String line6 = plugin.getStringConfig("gateway.kick-screen.line6", "&8------------------------------------------------");
        String line7 = plugin.getStringConfig("gateway.kick-screen.line7", "&aGo to &f#whitelist &aand click &f[Request Whitelist]&a!");

        LegacyComponentSerializer serializer = LegacyComponentSerializer.legacyAmpersand();

        return Component.empty()
                .append(serializer.deserialize(line1))
                .append(Component.newline())
                .append(serializer.deserialize(line2))
                .append(Component.newline())
                .append(serializer.deserialize(line3))
                .append(Component.newline())
                .append(serializer.deserialize(line4))
                .append(Component.newline())
                .append(serializer.deserialize(line5)
                        .clickEvent(ClickEvent.openUrl(inviteUrl)))
                .append(Component.newline())
                .append(serializer.deserialize(line6))
                .append(Component.newline())
                .append(serializer.deserialize(line7));
    }
}
`
    },
    {
      path: 'paper/src/main/java/com/zscraft/paper/storage/WhitelistStorage.java',
      name: 'WhitelistStorage.java',
      language: 'java',
      project: 'paper',
      description: 'Thread-safe JSON whitelist manager stored locally on Paper 26.2 in plugins/SyncWhitelist/whitelist.json.',
      content: `package com.zscraft.paper.storage;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.reflect.TypeToken;
import org.slf4j.Logger;

import java.io.Reader;
import java.io.Writer;
import java.lang.reflect.Type;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class WhitelistStorage {

    public static class Entry {
        public String username;
        public String discordId;
        public String discordTag;
        public String platform;
        public long addedAt;

        public Entry() {}

        public Entry(String username, String discordId, String discordTag, String platform) {
            this.username = username;
            this.discordId = discordId;
            this.discordTag = discordTag;
            this.platform = platform;
            this.addedAt = System.currentTimeMillis();
        }
    }

    private final Path storageFile;
    private final Logger logger;
    private final Gson gson;
    private final Map<String, Entry> entries = new ConcurrentHashMap<>();

    public WhitelistStorage(Path dataDirectory, Logger logger) {
        this.storageFile = dataDirectory.resolve("whitelist.json");
        this.logger = logger;
        this.gson = new GsonBuilder().setPrettyPrinting().create();
    }

    public synchronized void load() {
        entries.clear();
        if (!Files.exists(storageFile)) {
            save();
            return;
        }

        try (Reader reader = Files.newBufferedReader(storageFile)) {
            Type listType = new TypeToken<List<Entry>>() {}.getType();
            List<Entry> list = gson.fromJson(reader, listType);
            if (list != null) {
                for (Entry entry : list) {
                    if (entry.username != null) {
                        entries.put(entry.username.toLowerCase(Locale.ROOT), entry);
                    }
                }
            }
        } catch (Exception e) {
            logger.error("[SyncWhitelist] Failed to read whitelist.json: {}", e.getMessage());
        }
    }

    public synchronized void save() {
        try {
            if (!Files.exists(storageFile.getParent())) {
                Files.createDirectories(storageFile.getParent());
            }
            try (Writer writer = Files.newBufferedWriter(storageFile)) {
                List<Entry> list = new ArrayList<>(entries.values());
                gson.toJson(list, writer);
            }
        } catch (Exception e) {
            logger.error("[SyncWhitelist] Failed to save whitelist.json: {}", e.getMessage());
        }
    }

    public boolean isWhitelisted(String username) {
        if (username == null) return false;
        return entries.containsKey(username.toLowerCase(Locale.ROOT));
    }

    public boolean addPlayer(String username, String discordId, String tag, String platform) {
        if (username == null || username.trim().isEmpty()) return false;
        String cleanName = username.trim();
        Entry entry = new Entry(cleanName, discordId, tag, platform);
        entries.put(cleanName.toLowerCase(Locale.ROOT), entry);
        save();
        return true;
    }

    public boolean removePlayer(String username) {
        if (username == null) return false;
        Entry removed = entries.remove(username.toLowerCase(Locale.ROOT));
        if (removed != null) {
            save();
            return true;
        }
        return false;
    }

    public int size() {
        return entries.size();
    }

    public Collection<Entry> getAllEntries() {
        return Collections.unmodifiableCollection(entries.values());
    }

    public Entry getEntry(String username) {
        if (username == null) return null;
        return entries.get(username.toLowerCase(Locale.ROOT));
    }
}
`
    },
    {
      path: 'paper/src/main/java/com/zscraft/paper/discord/DiscordBotManager.java',
      name: 'DiscordBotManager.java',
      language: 'java',
      project: 'paper',
      description: 'JDA 5.2.1 Discord Bot for Paper 26.2: auto-sends verification panel on every restart, handles button modal, slash commands, roles, and audit logs.',
      content: `package com.zscraft.paper.discord;

import com.zscraft.paper.SyncWhitelistPaper;
import com.zscraft.paper.storage.WhitelistStorage;
import net.dv8tion.jda.api.EmbedBuilder;
import net.dv8tion.jda.api.JDA;
import net.dv8tion.jda.api.JDABuilder;
import net.dv8tion.jda.api.entities.Guild;
import net.dv8tion.jda.api.entities.Role;
import net.dv8tion.jda.api.entities.channel.concrete.TextChannel;
import net.dv8tion.jda.api.events.interaction.ModalInteractionEvent;
import net.dv8tion.jda.api.events.interaction.command.SlashCommandInteractionEvent;
import net.dv8tion.jda.api.events.interaction.component.ButtonInteractionEvent;
import net.dv8tion.jda.api.hooks.ListenerAdapter;
import net.dv8tion.jda.api.interactions.commands.OptionType;
import net.dv8tion.jda.api.interactions.commands.build.Commands;
import net.dv8tion.jda.api.interactions.commands.build.OptionData;
import net.dv8tion.jda.api.interactions.components.buttons.Button;
import net.dv8tion.jda.api.interactions.components.text.TextInput;
import net.dv8tion.jda.api.interactions.components.text.TextInputStyle;
import net.dv8tion.jda.api.interactions.modals.Modal;
import net.dv8tion.jda.api.requests.GatewayIntent;
import org.jetbrains.annotations.NotNull;
import org.slf4j.Logger;

import java.awt.Color;
import java.time.Instant;
import java.util.function.BiConsumer;

public class DiscordBotManager extends ListenerAdapter {

    private final SyncWhitelistPaper plugin;
    private final WhitelistStorage whitelist;
    private final Logger logger;
    private volatile JDA jda;

    public DiscordBotManager(SyncWhitelistPaper plugin, WhitelistStorage whitelist, Logger logger) {
        this.plugin = plugin;
        this.whitelist = whitelist;
        this.logger = logger;
    }

    public void start() {
        String token = plugin.getStringConfig("discord.token", "");
        try {
            jda = JDABuilder.createDefault(token)
                    .enableIntents(GatewayIntent.GUILD_MEMBERS)
                    .addEventListeners(this)
                    .build();

            jda.awaitReady();
            logger.info("[SyncWhitelist Bot] Logged into Discord as {}#{}",
                    jda.getSelfUser().getName(), jda.getSelfUser().getDiscriminator());

            String guildId = plugin.getStringConfig("discord.guild-id", "");
            Guild guild = jda.getGuildById(guildId);
            if (guild != null) {
                guild.updateCommands().addCommands(
                        Commands.slash("sendpanel", "Sends the interactive Whitelist Panel embed to this channel."),
                        Commands.slash("whitelist", "Directly whitelist your Minecraft account")
                                .addOption(OptionType.STRING, "username", "Your Minecraft username", true)
                                .addOptions(new OptionData(OptionType.STRING, "platform", "Java or Bedrock edition", true)
                                        .addChoice("Java Edition", "JAVA")
                                        .addChoice("Bedrock Edition", "BEDROCK"))
                ).queue();
                logger.info("[SyncWhitelist Bot] Slash commands registered in Guild: {}", guild.getName());

                // Auto-send Whitelist Panel on every Paper 26.2 server restart/startup
                String panelChannelId = plugin.getStringConfig("discord.panel-channel-id", "");
                if (panelChannelId != null && !panelChannelId.trim().isEmpty() && !panelChannelId.contains("PASTE")) {
                    TextChannel panelChannel = guild.getTextChannelById(panelChannelId);
                    if (panelChannel == null) {
                        panelChannel = jda.getTextChannelById(panelChannelId);
                    }
                    if (panelChannel != null) {
                        sendPanelToChannel(panelChannel);
                        logger.info("[SyncWhitelist Bot] Verification panel automatically sent to #{} ({}) on server restart!",
                                panelChannel.getName(), panelChannelId);
                    }
                }
            }
        } catch (Exception e) {
            logger.error("[SyncWhitelist Bot] Failed to initialize Discord Bot: {}", e.getMessage());
        }
    }

    public void shutdown() {
        if (jda != null) {
            jda.shutdown();
        }
    }

    @Override
    public void onSlashCommandInteraction(@NotNull SlashCommandInteractionEvent event) {
        if (event.getName().equals("sendpanel")) {
            sendPanelEmbed(event);
        } else if (event.getName().equals("whitelist")) {
            handleSlashWhitelist(event);
        }
    }

    public void sendPanelToChannel(TextChannel channel) {
        if (channel == null) return;
        String title = plugin.getStringConfig("discord.panel.title", "ZS CRAFT - Whitelist Verification");
        String desc = plugin.getStringConfig("discord.panel.description", "Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account.");
        String buttonText = plugin.getStringConfig("discord.panel.button-label", "📝 Whitelist Account");

        EmbedBuilder eb = new EmbedBuilder()
                .setTitle(title)
                .setDescription(desc + "\\n\\n" +
                        "**Features:**\\n" +
                        "• Instant automated whitelist access\\n" +
                        "• Java & Bedrock (Geyser/Floodgate) support\\n" +
                        "• No manual staff approval needed")
                .setColor(new Color(0x5865F2))
                .setThumbnail(channel.getGuild() != null ? channel.getGuild().getIconUrl() : null)
                .setFooter("SyncWhitelist Paper 26.2 • Maker: ZSENPEX", null)
                .setTimestamp(Instant.now());

        channel.sendMessageEmbeds(eb.build())
                .addActionRow(Button.primary("zscraft_open_modal", buttonText))
                .queue();
    }

    private void sendPanelEmbed(SlashCommandInteractionEvent event) {
        String title = plugin.getStringConfig("discord.panel.title", "ZS CRAFT - Whitelist Verification");
        String desc = plugin.getStringConfig("discord.panel.description", "Click the button below to whitelist your Minecraft account.");
        String buttonText = plugin.getStringConfig("discord.panel.button-label", "📝 Whitelist Account");

        EmbedBuilder eb = new EmbedBuilder()
                .setTitle(title)
                .setDescription(desc + "\\n\\n" +
                        "**Features:**\\n" +
                        "• Instant automated whitelist access\\n" +
                        "• Java & Bedrock (Geyser/Floodgate) support\\n" +
                        "• No manual staff approval needed")
                .setColor(new Color(0x5865F2))
                .setThumbnail(event.getGuild() != null ? event.getGuild().getIconUrl() : null)
                .setFooter("SyncWhitelist Paper 26.2 • Maker: ZSENPEX", null)
                .setTimestamp(Instant.now());

        event.replyEmbeds(eb.build())
                .addActionRow(Button.primary("zscraft_open_modal", buttonText))
                .queue();
    }

    @Override
    public void onButtonInteraction(@NotNull ButtonInteractionEvent event) {
        if (event.getComponentId().equals("zscraft_open_modal")) {
            TextInput usernameInput = TextInput.create("mc_username", "Minecraft Username", TextInputStyle.SHORT)
                    .setPlaceholder("e.g. Notch or Steve")
                    .setMinLength(3)
                    .setMaxLength(16)
                    .setRequired(true)
                    .build();

            TextInput platformInput = TextInput.create("mc_platform", "Edition (JAVA or BEDROCK)", TextInputStyle.SHORT)
                    .setPlaceholder("Type JAVA or BEDROCK")
                    .setMinLength(4)
                    .setMaxLength(7)
                    .setRequired(true)
                    .build();

            Modal modal = Modal.create("zscraft_modal", "Whitelist Your Minecraft Account")
                    .addActionRow(usernameInput)
                    .addActionRow(platformInput)
                    .build();

            event.replyModal(modal).queue();
        }
    }

    @Override
    public void onModalInteraction(@NotNull ModalInteractionEvent event) {
        if (!event.getModalId().equals("zscraft_modal")) return;

        String rawUsername = event.getValue("mc_username") != null ? event.getValue("mc_username").getAsString().trim() : "";
        String rawPlatform = event.getValue("mc_platform") != null ? event.getValue("mc_platform").getAsString().trim().toUpperCase() : "JAVA";

        String platform = rawPlatform.contains("BED") ? "BEDROCK" : "JAVA";
        String bedrockPrefix = plugin.getStringConfig("gateway.bedrock-prefix", ".");
        String finalName = platform.equals("BEDROCK") && !rawUsername.startsWith(bedrockPrefix)
                ? bedrockPrefix + rawUsername
                : rawUsername;

        processWhitelist(event.getUser().getId(), event.getUser().getAsTag(), finalName, platform, (success, msg) -> {
            if (success) {
                assignWhitelistRole(event.getGuild(), event.getUser().getId());
                event.reply("✅ **Success!** Your account **" + finalName + "** (" + platform + ") is now whitelisted!\\n" +
                        "You can launch Minecraft and connect to the server right now!").setEphemeral(true).queue();
                sendAuditLog(finalName, platform, event.getUser().getAsTag(), event.getUser().getId());
            } else {
                event.reply("❌ " + msg).setEphemeral(true).queue();
            }
        });
    }

    private void handleSlashWhitelist(SlashCommandInteractionEvent event) {
        String username = event.getOption("username") != null ? event.getOption("username").getAsString().trim() : "";
        String platform = event.getOption("platform") != null ? event.getOption("platform").getAsString().toUpperCase() : "JAVA";

        String bedrockPrefix = plugin.getStringConfig("gateway.bedrock-prefix", ".");
        String finalName = platform.equals("BEDROCK") && !username.startsWith(bedrockPrefix)
                ? bedrockPrefix + username
                : username;

        processWhitelist(event.getUser().getId(), event.getUser().getAsTag(), finalName, platform, (success, msg) -> {
            if (success) {
                assignWhitelistRole(event.getGuild(), event.getUser().getId());
                event.reply("✅ Whitelisted **" + finalName + "**! You can join the server now.").setEphemeral(true).queue();
                sendAuditLog(finalName, platform, event.getUser().getAsTag(), event.getUser().getId());
            } else {
                event.reply("❌ " + msg).setEphemeral(true).queue();
            }
        });
    }

    private void processWhitelist(String discordId, String tag, String username, String platform, BiConsumer<Boolean, String> callback) {
        if (whitelist.isWhitelisted(username)) {
            callback.accept(false, "The username **" + username + "** is already whitelisted!");
            return;
        }

        whitelist.addPlayer(username, discordId, tag, platform);
        logger.info("[SyncWhitelist Bot] Whitelisted '{}' ({}) via Discord user {}", username, platform, tag);
        callback.accept(true, "OK");
    }

    private void assignWhitelistRole(Guild guild, String userId) {
        if (guild == null) return;
        String roleId = plugin.getStringConfig("discord.role-to-give", "");
        if (roleId.isEmpty()) return;

        Role role = guild.getRoleById(roleId);
        if (role != null) {
            guild.retrieveMemberById(userId).queue(member -> guild.addRoleToMember(member, role).queue(), err -> {});
        }
    }

    private void sendAuditLog(String mcUser, String platform, String discordTag, String discordId) {
        String logChannelId = plugin.getStringConfig("discord.admin-log-channel-id", "");
        if (logChannelId.isEmpty() || jda == null) return;

        TextChannel channel = jda.getTextChannelById(logChannelId);
        if (channel != null) {
            EmbedBuilder eb = new EmbedBuilder()
                    .setTitle("🛡️ New Player Whitelisted (Paper 26.2)")
                    .addField("Minecraft Player", "**" + mcUser + "**", true)
                    .addField("Platform", platform, true)
                    .addField("Discord Account", discordTag + " (<@" + discordId + ">)", false)
                    .setColor(new Color(0x2ECC71))
                    .setFooter("SyncWhitelist Paper 26.2 • Maker: ZSENPEX", null)
                    .setTimestamp(Instant.now());
            channel.sendMessageEmbeds(eb.build()).queue();
        }
    }
}
`
    },
    {
      path: 'paper/src/main/java/com/zscraft/paper/command/SyncWhitelistCommand.java',
      name: 'SyncWhitelistCommand.java',
      language: 'java',
      project: 'paper',
      description: 'Paper 26.2 console and player command with tab completion: /syncwhitelist (aliases /zscraft, /swl) reload and whitelist add/remove/check/list.',
      content: `package com.zscraft.paper.command;

import com.zscraft.paper.SyncWhitelistPaper;
import com.zscraft.paper.storage.WhitelistStorage;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.jetbrains.annotations.NotNull;
import org.jetbrains.annotations.Nullable;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.Collections;
import java.util.List;

public class SyncWhitelistCommand implements CommandExecutor, TabCompleter {

    private final SyncWhitelistPaper plugin;
    private final WhitelistStorage whitelist;

    public SyncWhitelistCommand(SyncWhitelistPaper plugin, WhitelistStorage whitelist) {
        this.plugin = plugin;
        this.whitelist = whitelist;
    }

    @Override
    public boolean onCommand(@NotNull CommandSender sender, @NotNull Command command, @NotNull String label, @NotNull String[] args) {
        if (!sender.hasPermission("zscraft.admin")) {
            sender.sendMessage(Component.text("[SyncWhitelist] You do not have permission to use this command.", NamedTextColor.RED));
            return true;
        }

        if (args.length == 0) {
            sender.sendMessage(Component.text("--- SyncWhitelist Paper 26.2 Gateway (By ZSENPEX) ---", NamedTextColor.GOLD));
            sender.sendMessage(Component.text("/" + label + " reload - Reload configuration and whitelist.json", NamedTextColor.YELLOW));
            sender.sendMessage(Component.text("/" + label + " whitelist add <player> [JAVA|BEDROCK] - Add a player to whitelist", NamedTextColor.YELLOW));
            sender.sendMessage(Component.text("/" + label + " whitelist remove <player> - Remove a player from whitelist", NamedTextColor.YELLOW));
            sender.sendMessage(Component.text("/" + label + " whitelist check <player> - Check whitelist status", NamedTextColor.YELLOW));
            sender.sendMessage(Component.text("/" + label + " whitelist list - View all whitelisted players", NamedTextColor.YELLOW));
            return true;
        }

        if (args[0].equalsIgnoreCase("reload")) {
            plugin.reloadPluginConfig();
            whitelist.load();
            sender.sendMessage(Component.text("[SyncWhitelist] Reloaded config.yml and whitelist.json successfully!", NamedTextColor.GREEN));
            return true;
        }

        if (args[0].equalsIgnoreCase("whitelist")) {
            if (args.length < 2) {
                sender.sendMessage(Component.text("Usage: /" + label + " whitelist <add|remove|check|list>", NamedTextColor.RED));
                return true;
            }

            String sub = args[1].toLowerCase();
            if (sub.equals("add")) {
                if (args.length < 3) {
                    sender.sendMessage(Component.text("Usage: /" + label + " whitelist add <player> [JAVA|BEDROCK]", NamedTextColor.RED));
                    return true;
                }
                String name = args[2];
                String platform = args.length >= 4 ? args[3].toUpperCase() : "JAVA";
                whitelist.addPlayer(name, "CONSOLE", "ConsoleAdmin", platform);
                sender.sendMessage(Component.text("[SyncWhitelist] Added " + name + " (" + platform + ") to whitelist!", NamedTextColor.GREEN));
                return true;
            }

            if (sub.equals("remove")) {
                if (args.length < 3) {
                    sender.sendMessage(Component.text("Usage: /" + label + " whitelist remove <player>", NamedTextColor.RED));
                    return true;
                }
                String name = args[2];
                boolean removed = whitelist.removePlayer(name);
                if (removed) {
                    sender.sendMessage(Component.text("[SyncWhitelist] Removed " + name + " from whitelist.", NamedTextColor.GREEN));
                } else {
                    sender.sendMessage(Component.text("[SyncWhitelist] Player " + name + " was not in whitelist.", NamedTextColor.RED));
                }
                return true;
            }

            if (sub.equals("check")) {
                if (args.length < 3) {
                    sender.sendMessage(Component.text("Usage: /" + label + " whitelist check <player>", NamedTextColor.RED));
                    return true;
                }
                String name = args[2];
                boolean isListed = whitelist.isWhitelisted(name);
                sender.sendMessage(Component.text(
                        "[SyncWhitelist] " + name + " is " + (isListed ? "WHITELISTED (Allowed)" : "NOT WHITELISTED (Blocked)"),
                        isListed ? NamedTextColor.GREEN : NamedTextColor.RED));
                return true;
            }

            if (sub.equals("list")) {
                Collection<WhitelistStorage.Entry> all = whitelist.getAllEntries();
                sender.sendMessage(Component.text("[SyncWhitelist] Total whitelisted players: " + all.size(), NamedTextColor.AQUA));
                StringBuilder sb = new StringBuilder();
                for (WhitelistStorage.Entry e : all) {
                    if (sb.length() > 0) sb.append(", ");
                    sb.append(e.username).append(" (").append(e.platform).append(")");
                }
                sender.sendMessage(Component.text(sb.length() > 0 ? sb.toString() : "(none)", NamedTextColor.WHITE));
                return true;
            }
        }

        sender.sendMessage(Component.text("Unknown subcommand. Run /" + label + " for help.", NamedTextColor.RED));
        return true;
    }

    @Override
    public @Nullable List<String> onTabComplete(@NotNull CommandSender sender, @NotNull Command command, @NotNull String label, @NotNull String[] args) {
        if (!sender.hasPermission("zscraft.admin")) return Collections.emptyList();

        if (args.length == 1) {
            return filterPrefix(Arrays.asList("reload", "whitelist"), args[0]);
        }
        if (args.length == 2 && args[0].equalsIgnoreCase("whitelist")) {
            return filterPrefix(Arrays.asList("add", "remove", "check", "list"), args[1]);
        }
        if (args.length == 3 && args[0].equalsIgnoreCase("whitelist")
                && (args[1].equalsIgnoreCase("remove") || args[1].equalsIgnoreCase("check"))) {
            List<String> names = new ArrayList<>();
            for (WhitelistStorage.Entry e : whitelist.getAllEntries()) {
                names.add(e.username);
            }
            return filterPrefix(names, args[2]);
        }
        if (args.length == 4 && args[0].equalsIgnoreCase("whitelist") && args[1].equalsIgnoreCase("add")) {
            return filterPrefix(Arrays.asList("JAVA", "BEDROCK"), args[3]);
        }
        return Collections.emptyList();
    }

    private List<String> filterPrefix(List<String> options, String prefix) {
        List<String> result = new ArrayList<>();
        String lower = prefix.toLowerCase();
        for (String opt : options) {
            if (opt.toLowerCase().startsWith(lower)) {
                result.add(opt);
            }
        }
        return result;
    }
}
`
    }
  ];
}
