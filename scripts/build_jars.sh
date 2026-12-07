#!/bin/bash
set -e

BUILD_DIR="/app/applet/build-workspace"
OUTPUT_DIR="/app/applet/public/downloads"

if ! command -v mvn &> /dev/null || ! command -v javac &> /dev/null; then
    echo "Build tools missing. Installing OpenJDK 17 and Maven..."
    apt-get update && apt-get install -y --no-install-recommends openjdk-17-jdk-headless maven
fi

rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"
mkdir -p "$OUTPUT_DIR"

cd "$BUILD_DIR"

# Write root pom.xml
cat << 'EOF' > pom.xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <groupId>com.zscraft</groupId>
    <artifactId>zscraft-parent</artifactId>
    <version>1.0.0</version>
    <packaging>pom</packaging>
    <modules>
        <module>paper</module>
        <module>velocity</module>
    </modules>
</project>
EOF

# Setup Paper Module
mkdir -p paper/src/main/java/com/zscraft/paper
mkdir -p paper/src/main/resources

cat << 'EOF' > paper/pom.xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <groupId>com.zscraft</groupId>
    <artifactId>zscraft-paper</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>
    <name>ZS CRAFT - Paper</name>

    <properties>
        <java.version>17</java.version>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>

    <repositories>
        <repository>
            <id>papermc</id>
            <url>https://repo.papermc.io/repository/maven-public/</url>
        </repository>
    </repositories>

    <dependencies>
        <dependency>
            <groupId>io.papermc.paper</groupId>
            <artifactId>paper-api</artifactId>
            <version>1.20.4-R0.1-SNAPSHOT</version>
            <scope>provided</scope>
        </dependency>
    </dependencies>

    <build>
        <finalName>ZSCraft-Paper</finalName>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.13.0</version>
                <configuration>
                    <source>17</source>
                    <target>17</target>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
EOF

cat << 'EOF' > paper/src/main/resources/paper-plugin.yml
name: ZSCraft-Paper
version: '1.0.0'
main: com.zscraft.paper.ZSCraftPaper
api-version: '1.20'
author: ZSENPEX
description: ZS CRAFT - Multi-server Whitelist sync hook for Paper backend servers
permissions:
  zscraft.admin:
    description: Allows reloading and checking ZS CRAFT sync status
    default: op
EOF

cat << 'EOF' > paper/src/main/resources/plugin.yml
name: ZSCraft-Paper
version: '1.0.0'
main: com.zscraft.paper.ZSCraftPaper
api-version: '1.20'
author: ZSENPEX
description: ZS CRAFT - Multi-server Whitelist sync hook for Paper backend servers
permissions:
  zscraft.admin:
    description: Allows reloading and checking ZS CRAFT sync status
    default: op
EOF

cat << 'EOF' > paper/src/main/resources/config.yml
# ===================================================================
#  ZS CRAFT - Paper Backend Server Hook (By ZSENPEX)
# ===================================================================

proxy:
  # IP address of your Velocity proxy server
  host: "127.0.0.1"
  # Port on which Velocity listens for Paper sync connections
  port: 25585
  # PASTE THE AUTO-GENERATED RANDOM KEY FROM VELOCITY CONSOLE HERE:
  # When Velocity boots, it prints this key in the console and saves it to its config.yml
  sync-token: "PASTE_VELOCITY_AUTO_GENERATED_KEY_HERE"
  server-name: "survival-1"

whitelist:
  auto-whitelist-console: true
  update-bukkit-whitelist: true
  bedrock-prefix: "."
  floodgate-command: "fwhitelist add %player%"
  log-to-console: true
EOF

cat << 'EOF' > paper/src/main/java/com/zscraft/paper/ZSCraftPaper.java
package com.zscraft.paper;

import org.bukkit.Bukkit;
import org.bukkit.OfflinePlayer;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.plugin.java.JavaPlugin;

public class ZSCraftPaper extends JavaPlugin implements CommandExecutor {

    private SyncClient syncClient;

    @Override
    public void onEnable() {
        saveDefaultConfig();

        getLogger().info("==================================================");
        getLogger().info("   ZS CRAFT (Paper Backend Hook) - By ZSENPEX     ");
        getLogger().info("==================================================");

        startClient();

        if (getCommand("zscraft") != null) {
            getCommand("zscraft").setExecutor(this);
        }
    }

    @Override
    public void onDisable() {
        if (syncClient != null) {
            syncClient.stop();
        }
        getLogger().info("[ZS CRAFT] Disconnected from Velocity Proxy.");
    }

    public void startClient() {
        String host = getConfig().getString("proxy.host", "127.0.0.1");
        int port = getConfig().getInt("proxy.port", 25585);
        String token = getConfig().getString("proxy.sync-token", "");
        String serverName = getConfig().getString("proxy.server-name", "paper-node");

        if (token.isEmpty() || token.contains("PASTE_VELOCITY")) {
            getLogger().warning("==================================================");
            getLogger().warning("[ZS CRAFT] Secret sync-token is not set in config.yml!");
            getLogger().warning("Check your Velocity console for the auto-generated key,");
            getLogger().warning("and paste it into plugins/ZSCraft-Paper/config.yml!");
            getLogger().warning("==================================================");
            return;
        }

        syncClient = new SyncClient(this, host, port, token, serverName);
        syncClient.start();
    }

    public void handleWhitelistPacket(String platform, String username) {
        Bukkit.getScheduler().runTask(this, () -> {
            boolean log = getConfig().getBoolean("whitelist.log-to-console", true);
            boolean autoConsole = getConfig().getBoolean("whitelist.auto-whitelist-console", true);
            boolean updateBukkit = getConfig().getBoolean("whitelist.update-bukkit-whitelist", true);

            if (updateBukkit) {
                try {
                    OfflinePlayer offlinePlayer = Bukkit.getOfflinePlayer(username);
                    offlinePlayer.setWhitelisted(true);
                } catch (Exception e) {
                    getLogger().warning("[ZS CRAFT] Could not set Bukkit OfflinePlayer whitelist for: " + username);
                }
            }

            if (autoConsole) {
                Bukkit.dispatchCommand(Bukkit.getConsoleSender(), "whitelist add " + username);
            }

            if (platform.equalsIgnoreCase("BEDROCK")) {
                String floodgateCmd = getConfig().getString("whitelist.floodgate-command", "");
                if (floodgateCmd != null && !floodgateCmd.isEmpty()) {
                    String formattedCmd = floodgateCmd.replace("%player%", username);
                    Bukkit.dispatchCommand(Bukkit.getConsoleSender(), formattedCmd);
                }
            }

            if (log) {
                getLogger().info(String.format("§a[ZS CRAFT] Synchronized whitelist for player '%s' (%s)!", username, platform));
            }
        });
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!sender.hasPermission("zscraft.admin")) {
            sender.sendMessage("§c[ZS CRAFT] You do not have permission (zscraft.admin).");
            return true;
        }

        if (args.length > 0) {
            if (args[0].equalsIgnoreCase("reload")) {
                reloadConfig();
                if (syncClient != null) {
                    syncClient.stop();
                }
                startClient();
                sender.sendMessage("§a[ZS CRAFT] Configuration reloaded and reconnect initiated!");
                return true;
            } else if (args[0].equalsIgnoreCase("reconnect")) {
                if (syncClient != null) {
                    syncClient.reconnect();
                    sender.sendMessage("§e[ZS CRAFT] Forcing immediate reconnection to Velocity...");
                } else {
                    startClient();
                    sender.sendMessage("§e[ZS CRAFT] Starting sync client...");
                }
                return true;
            }
        }

        boolean connected = syncClient != null && syncClient.isConnected();
        String lastStatus = syncClient != null ? syncClient.getLastStatus() : "Not initialized";

        sender.sendMessage("§6==================================================");
        sender.sendMessage("§6          ZS CRAFT Status (By ZSENPEX)           ");
        sender.sendMessage("§6==================================================");
        sender.sendMessage("§7Connected to Velocity: " + (connected ? "§a✔ CONNECTED" : "§c✖ DISCONNECTED"));
        sender.sendMessage("§7Target Proxy: §f" + getConfig().getString("proxy.host") + ":" + getConfig().getInt("proxy.port"));
        sender.sendMessage("§7Server Node: §f" + getConfig().getString("proxy.server-name"));
        sender.sendMessage("§7Sync Status: §e" + lastStatus);
        sender.sendMessage("§7Commands: §f/zscraft reload §7| §f/zscraft reconnect");
        sender.sendMessage("§6==================================================");
        return true;
    }
}
EOF

cat << 'EOF' > paper/src/main/java/com/zscraft/paper/SyncClient.java
package com.zscraft.paper;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.ConnectException;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.net.UnknownHostException;

public class SyncClient {

    private final ZSCraftPaper plugin;
    private final String host;
    private final int port;
    private final String token;
    private final String serverName;

    private volatile boolean running = false;
    private volatile boolean connected = false;
    private volatile String lastStatus = "Initializing...";
    private Socket socket;
    private PrintWriter out;
    private BufferedReader in;
    private Thread clientThread;
    private Thread pingThread;

    public SyncClient(ZSCraftPaper plugin, String host, int port, String token, String serverName) {
        this.plugin = plugin;
        this.host = (host == null || host.trim().isEmpty()) ? "127.0.0.1" : host.trim();
        this.port = port;
        this.token = token != null ? token.trim() : "";
        this.serverName = (serverName == null || serverName.trim().isEmpty()) ? "paper-node" : serverName.trim();
    }

    public void start() {
        if (running) return;
        running = true;
        clientThread = new Thread(this::runConnectionLoop, "ZSCraft-ClientThread");
        clientThread.setDaemon(true);
        clientThread.start();
    }

    public void stop() {
        running = false;
        closeSocket();
        if (clientThread != null && clientThread.isAlive()) {
            clientThread.interrupt();
        }
    }

    public void reconnect() {
        closeSocket();
    }

    private void runConnectionLoop() {
        int attempt = 0;

        while (running) {
            attempt++;
            connected = false;
            try {
                plugin.getLogger().info(String.format("[ZS CRAFT] Connecting to Velocity Proxy at %s:%d (Attempt #%d)...", host, port, attempt));
                lastStatus = String.format("Connecting to %s:%d...", host, port);

                socket = new Socket();
                socket.setTcpNoDelay(true);
                socket.setKeepAlive(true);
                // Connect with 7-second timeout to prevent hanging indefinitely
                socket.connect(new InetSocketAddress(host, port), 7000);

                out = new PrintWriter(socket.getOutputStream(), true);
                in = new BufferedReader(new InputStreamReader(socket.getInputStream()));

                // Send authentication handshake
                out.println("AUTH " + token + " " + serverName);

                socket.setSoTimeout(10000); // 10 second timeout waiting for auth response
                String response = in.readLine();
                socket.setSoTimeout(0); // reset timeout for long-lived listener

                if (response != null && response.equals("AUTH_OK")) {
                    connected = true;
                    lastStatus = "Connected and authenticated with Velocity!";
                    plugin.getLogger().info("==================================================");
                    plugin.getLogger().info(String.format("§a[ZS CRAFT] Successfully connected & authenticated with Velocity at %s:%d!", host, port));
                    plugin.getLogger().info(String.format("§a[ZS CRAFT] Node name: '%s' | Whitelist sync active!", serverName));
                    plugin.getLogger().info("==================================================");

                    // Start background keepalive ping thread
                    startPingThread();

                    String line;
                    while (running && (line = in.readLine()) != null) {
                        if (line.startsWith("WHITELIST_ADD:")) {
                            String[] parts = line.split(":", 3);
                            if (parts.length == 3) {
                                String platform = parts[1];
                                String username = parts[2];
                                plugin.handleWhitelistPacket(platform, username);
                            }
                        } else if (line.equals("PING")) {
                            if (out != null) out.println("PONG");
                        } else if (line.equals("PONG")) {
                            // Keepalive acknowledged
                        }
                    }
                } else {
                    String reason = response != null ? response : "Empty response / closed connection";
                    lastStatus = "Handshake rejected: " + reason;
                    plugin.getLogger().warning("==================================================");
                    plugin.getLogger().warning("[ZS CRAFT] ❌ Velocity rejected authentication handshake!");
                    plugin.getLogger().warning("[ZS CRAFT] Reason: " + reason);
                    plugin.getLogger().warning("[ZS CRAFT] Ensure 'proxy.sync-token' in Paper config matches Velocity's 'sync.sync-token'.");
                    plugin.getLogger().warning("[ZS CRAFT] You can view Velocity's active key by running: /zscraft key");
                    plugin.getLogger().warning("==================================================");
                }
            } catch (ConnectException e) {
                lastStatus = String.format("Connection refused at %s:%d", host, port);
                plugin.getLogger().warning(String.format("[ZS CRAFT] ❌ Connection refused to Velocity at %s:%d!", host, port));
                plugin.getLogger().warning("[ZS CRAFT] Troubleshooting:");
                plugin.getLogger().warning("  1) Is Velocity proxy started and running ZS CRAFT?");
                plugin.getLogger().warning("  2) In plugins/ZSCraft-Paper/config.yml, is 'proxy.host' correct?");
                plugin.getLogger().warning("     -> If on separate VPS/Docker containers, use Velocity's IP address (NOT 127.0.0.1)!");
                plugin.getLogger().warning(String.format("  3) Is port %d open in Velocity's firewall (ufw allow %d/tcp)?", port, port));
            } catch (UnknownHostException e) {
                lastStatus = "Unknown host: " + host;
                plugin.getLogger().warning(String.format("[ZS CRAFT] ❌ Cannot resolve host '%s'! Check 'proxy.host' in plugins/ZSCraft-Paper/config.yml.", host));
            } catch (SocketTimeoutException e) {
                lastStatus = String.format("Timeout connecting to %s:%d", host, port);
                plugin.getLogger().warning(String.format("[ZS CRAFT] ❌ Connection timed out to %s:%d! Check firewall/security groups.", host, port));
            } catch (Exception e) {
                String msg = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
                lastStatus = "Error: " + msg;
                plugin.getLogger().warning(String.format("[ZS CRAFT] Connection dropped: %s. Retrying in 5s...", msg));
            }

            connected = false;
            closeSocket();

            if (running) {
                try {
                    Thread.sleep(5000);
                } catch (InterruptedException ignored) {
                    break;
                }
            }
        }
    }

    private void startPingThread() {
        if (pingThread != null && pingThread.isAlive()) {
            pingThread.interrupt();
        }
        pingThread = new Thread(() -> {
            while (running && connected) {
                try {
                    Thread.sleep(15000);
                    if (out != null) {
                        out.println("PING");
                    }
                } catch (InterruptedException ignored) {
                    break;
                } catch (Exception e) {
                    break;
                }
            }
        }, "ZSCraft-KeepalivePing");
        pingThread.setDaemon(true);
        pingThread.start();
    }

    private synchronized void closeSocket() {
        connected = false;
        try {
            if (socket != null && !socket.isClosed()) {
                socket.close();
            }
        } catch (Exception ignored) {}
    }

    public boolean isConnected() {
        return connected;
    }

    public String getLastStatus() {
        return lastStatus;
    }
}
EOF

# Setup Velocity Module
mkdir -p velocity/src/main/java/com/zscraft/velocity
mkdir -p velocity/src/main/resources

cat << 'EOF' > velocity/pom.xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <groupId>com.zscraft</groupId>
    <artifactId>zscraft-velocity</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>
    <name>ZS CRAFT - Velocity</name>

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
        <dependency>
            <groupId>com.velocitypowered</groupId>
            <artifactId>velocity-api</artifactId>
            <version>${velocity.version}</version>
            <scope>provided</scope>
        </dependency>
        <dependency>
            <groupId>net.dv8tion</groupId>
            <artifactId>JDA</artifactId>
            <version>${jda.version}</version>
            <exclusions>
                <exclusion>
                    <groupId>club.minnced</groupId>
                    <artifactId>opus-java</artifactId>
                </exclusion>
            </exclusions>
        </dependency>
        <dependency>
            <groupId>com.google.code.gson</groupId>
            <artifactId>gson</artifactId>
            <version>2.10.1</version>
            <scope>provided</scope>
        </dependency>
        <dependency>
            <groupId>org.yaml</groupId>
            <artifactId>snakeyaml</artifactId>
            <version>2.2</version>
        </dependency>
    </dependencies>

    <build>
        <finalName>ZSCraft-Velocity</finalName>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.13.0</version>
                <configuration>
                    <source>17</source>
                    <target>17</target>
                </configuration>
            </plugin>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-shade-plugin</artifactId>
                <version>3.5.2</version>
                <executions>
                    <execution>
                        <phase>package</phase>
                        <goals>
                            <goal>shade</goal>
                        </goals>
                        <configuration>
                            <createDependencyReducedPom>false</createDependencyReducedPom>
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
</project>
EOF

cat << 'EOF' > velocity/src/main/resources/velocity-plugin.json
{
  "id": "zscraft",
  "name": "ZS CRAFT",
  "version": "1.0.0",
  "description": "ZS CRAFT - Discord Whitelist & Multi-Paper Backend Sync Hub by ZSENPEX",
  "authors": ["ZSENPEX"],
  "main": "com.zscraft.velocity.ZSCraftVelocity"
}
EOF

cat << 'EOF' > velocity/src/main/resources/config.yml
# ===================================================================
#  ZS CRAFT - Velocity 4.3.0 Master Proxy (By ZSENPEX)
# ===================================================================

discord:
  token: "PASTE_YOUR_DISCORD_BOT_TOKEN_HERE"
  guild-id: "123456789012345678"
  panel-channel-id: "123456789012345678"
  admin-log-channel-id: "123456789012345678"
  panel:
    title: "ZS CRAFT - Whitelist Verification"
    description: "Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account."
    button-text: "📝 Whitelist Account"

sync:
  port: 25585
  # LEAVE EMPTY OR "AUTO" TO AUTOMATICALLY GENERATE A SECURE KEY ON STARTUP!
  # Velocity will auto-generate a high-entropy key, print it in the console,
  # and automatically save it right here into this file!
  sync-token: ""

whitelist:
  bedrock-prefix: "."
  enforce-at-proxy: true
  kick-message: "§c[ZS CRAFT] You are not whitelisted! Please join our Discord to whitelist."
  role-to-give: ""
EOF

cat << 'EOF' > velocity/src/main/java/com/zscraft/velocity/ZSCraftVelocity.java
package com.zscraft.velocity;

import com.google.inject.Inject;
import com.velocitypowered.api.command.SimpleCommand;
import com.velocitypowered.api.event.Subscribe;
import com.velocitypowered.api.event.connection.PreLoginEvent;
import com.velocitypowered.api.event.proxy.ProxyInitializeEvent;
import com.velocitypowered.api.event.proxy.ProxyShutdownEvent;
import com.velocitypowered.api.plugin.Plugin;
import com.velocitypowered.api.plugin.annotation.DataDirectory;
import com.velocitypowered.api.proxy.ProxyServer;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.slf4j.Logger;
import org.yaml.snakeyaml.DumperOptions;
import org.yaml.snakeyaml.Yaml;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.Map;

@Plugin(
    id = "zscraft",
    name = "ZS CRAFT",
    version = "1.0.0",
    description = "ZS CRAFT - Discord Whitelist & Multi-Paper Backend Sync Hub by ZSENPEX",
    authors = {"ZSENPEX"}
)
public class ZSCraftVelocity {

    private final ProxyServer proxy;
    private final Logger logger;
    private final Path dataDirectory;

    private DiscordBotManager discordBotManager;
    private NetworkSyncServer networkSyncServer;
    private WhitelistStorage whitelistStorage;
    private Map<String, Object> configMap;
    private String activeSyncToken;

    @Inject
    public ZSCraftVelocity(ProxyServer proxy, Logger logger, @DataDirectory Path dataDirectory) {
        this.proxy = proxy;
        this.logger = logger;
        this.dataDirectory = dataDirectory;
    }

    @Subscribe
    public void onProxyInitialization(ProxyInitializeEvent event) {
        logger.info("====================================================================");
        logger.info("          ZS CRAFT - Velocity 4.3.0 (By ZSENPEX)                   ");
        logger.info("====================================================================");

        loadConfiguration();

        whitelistStorage = new WhitelistStorage(dataDirectory, logger);
        whitelistStorage.load();

        int syncPort = getIntConfig("sync.port", 25585);
        String syncBindHost = getStringConfig("sync.bind-host", "0.0.0.0");
        activeSyncToken = getStringConfig("sync.sync-token", "");

        // AUTO-GENERATE RANDOM KEY IF EMPTY OR DEFAULT
        if (activeSyncToken.isEmpty() || activeSyncToken.equalsIgnoreCase("AUTO") || activeSyncToken.contains("RANDOM_GENERATED") || activeSyncToken.contains("PASTE_")) {
            activeSyncToken = generateSecureToken();
            setSyncTokenAndSave(activeSyncToken, syncPort);
            
            logger.info("====================================================================");
            logger.info(" [ZS CRAFT] AUTO-GENERATED SECRET BACKEND SYNC KEY:");
            logger.info(" >>> {} <<<", activeSyncToken);
            logger.info(" Saved automatically to plugins/ZSCraft/config.yml!");
            logger.info(" Paste this exact key into plugins/ZSCraft-Paper/config.yml on all servers!");
            logger.info("====================================================================");
        } else {
            logger.info("[ZS CRAFT] Using configured sync key: {}...", activeSyncToken.substring(0, Math.min(8, activeSyncToken.length())));
        }

        // Start Socket Sync Server for Paper backend servers (bind 0.0.0.0)
        networkSyncServer = new NetworkSyncServer(this, syncBindHost, syncPort, activeSyncToken, logger);
        networkSyncServer.start();

        // Start Discord Bot Manager
        String botToken = getStringConfig("discord.token", "");
        if (botToken.isEmpty() || botToken.contains("PASTE_YOUR")) {
            logger.warn("[ZS CRAFT] Discord bot token is not configured in config.yml! Discord features disabled.");
        } else {
            discordBotManager = new DiscordBotManager(this, botToken, logger);
            discordBotManager.start();
        }

        // Register Velocity Console Command /zscraft
        registerCommands();

        logger.info("[ZS CRAFT] System fully ready! Paper sync hub active on {}:{}", syncBindHost, syncPort);
    }

    @Subscribe
    public void onProxyShutdown(ProxyShutdownEvent event) {
        logger.info("[ZS CRAFT] Shutting down Discord Bot and Paper Sync Hub...");
        if (discordBotManager != null) {
            discordBotManager.shutdown();
        }
        if (networkSyncServer != null) {
            networkSyncServer.stop();
        }
        if (whitelistStorage != null) {
            whitelistStorage.save();
        }
    }

    @Subscribe
    public void onPreLogin(PreLoginEvent event) {
        boolean enforce = getBooleanConfig("whitelist.enforce-at-proxy", true);
        if (!enforce) return;

        String username = event.getUsername();
        if (!whitelistStorage.isWhitelisted(username)) {
            String kickMsg = getStringConfig("whitelist.kick-message", "§c[ZS CRAFT] You are not whitelisted! Join our Discord.");
            event.setResult(PreLoginEvent.PreLoginComponentResult.denied(Component.text(kickMsg)));
            logger.info("[ZS CRAFT] Denied connection to {} (not whitelisted)", username);
        }
    }

    public void addWhitelistPlayer(String username, String platform, String discordUserId, String discordTag) {
        whitelistStorage.addPlayer(username, platform, discordUserId, discordTag);
        whitelistStorage.save();

        int count = networkSyncServer.broadcastWhitelist(username, platform);
        logger.info("[ZS CRAFT] Added '{}' ({}) via Discord. Synced to {} Paper server(s).", username, platform, count);
    }

    private String generateSecureToken() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder("ZSCRAFT_");
        for (int i = 0; i < 24; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private void setSyncTokenAndSave(String newToken, int port) {
        try {
            Map<String, Object> syncSection = (Map<String, Object>) configMap.get("sync");
            if (syncSection == null) {
                syncSection = new HashMap<>();
                configMap.put("sync", syncSection);
            }
            syncSection.put("port", port);
            syncSection.put("sync-token", newToken);

            File configFile = dataDirectory.resolve("config.yml").toFile();
            DumperOptions options = new DumperOptions();
            options.setDefaultFlowStyle(DumperOptions.FlowStyle.BLOCK);
            options.setPrettyFlow(true);
            Yaml yaml = new Yaml(options);
            try (FileWriter writer = new FileWriter(configFile)) {
                yaml.dump(configMap, writer);
            }
        } catch (Exception e) {
            logger.error("[ZS CRAFT] Failed to save auto-generated sync key to config.yml", e);
        }
    }

    private void registerCommands() {
        proxy.getCommandManager().register("zscraft", new SimpleCommand() {
            @Override
            public void execute(Invocation invocation) {
                String[] args = invocation.arguments();
                if (args.length > 0) {
                    if (args[0].equalsIgnoreCase("key")) {
                        invocation.source().sendMessage(Component.text("§6[ZS CRAFT] Secret Backend Sync Key: §a" + activeSyncToken));
                        invocation.source().sendMessage(Component.text("§7Paste this exact key into plugins/ZSCraft-Paper/config.yml"));
                        return;
                    }
                    if (args[0].equalsIgnoreCase("sendpanel") || args[0].equalsIgnoreCase("panel")) {
                        String targetChannelId = args.length > 1 ? args[1] : getStringConfig("discord.panel-channel-id", "");
                        if (discordBotManager == null) {
                            invocation.source().sendMessage(Component.text("§c[ZS CRAFT] Discord Bot is not running! Check 'discord.token' in config.yml."));
                            return;
                        }
                        if (targetChannelId == null || targetChannelId.trim().isEmpty() || targetChannelId.contains("123456789")) {
                            invocation.source().sendMessage(Component.text("§c[ZS CRAFT] No valid channel ID specified! Use: /zscraft sendpanel <channel-id> or set discord.panel-channel-id in config.yml"));
                            return;
                        }
                        boolean dispatched = discordBotManager.dispatchPanel(targetChannelId.trim());
                        if (dispatched) {
                            invocation.source().sendMessage(Component.text("§a[ZS CRAFT] Whitelist Panel successfully dispatched to Discord channel: " + targetChannelId));
                        } else {
                            invocation.source().sendMessage(Component.text("§c[ZS CRAFT] Failed to dispatch panel! Check Velocity console for error details."));
                        }
                        return;
                    }
                    if (args[0].equalsIgnoreCase("reload")) {
                        loadConfiguration();
                        invocation.source().sendMessage(Component.text("§a[ZS CRAFT] Configuration reloaded!"));
                        return;
                    }
                }

                int count = networkSyncServer != null ? networkSyncServer.getConnectedCount() : 0;
                invocation.source().sendMessage(Component.text("§6=================================================="));
                invocation.source().sendMessage(Component.text("§6          ZS CRAFT Velocity Hub (By ZSENPEX)     "));
                invocation.source().sendMessage(Component.text("§6=================================================="));
                invocation.source().sendMessage(Component.text("§7Connected Paper Servers: §a" + count));
                invocation.source().sendMessage(Component.text("§7Total Whitelisted Players: §e" + (whitelistStorage != null ? whitelistStorage.getCount() : 0)));
                invocation.source().sendMessage(Component.text("§7Commands:"));
                invocation.source().sendMessage(Component.text("  §f/zscraft key §7- View secret backend sync token"));
                invocation.source().sendMessage(Component.text("  §f/zscraft sendpanel [channel-id] §7- Post whitelist panel embed to Discord"));
                invocation.source().sendMessage(Component.text("  §f/zscraft reload §7- Reload configuration"));
                invocation.source().sendMessage(Component.text("§6=================================================="));
            }

            @Override
            public boolean hasPermission(Invocation invocation) {
                return invocation.source().hasPermission("zscraft.admin");
            }
        });
    }

    private void loadConfiguration() {
        try {
            if (!Files.exists(dataDirectory)) {
                Files.createDirectories(dataDirectory);
            }
            File configFile = dataDirectory.resolve("config.yml").toFile();
            if (!configFile.exists()) {
                try (InputStream in = getClass().getResourceAsStream("/config.yml")) {
                    if (in != null) {
                        Files.copy(in, configFile.toPath());
                    }
                }
            }
            Yaml yaml = new Yaml();
            try (FileInputStream fis = new FileInputStream(configFile)) {
                configMap = yaml.load(fis);
            }
            if (configMap == null) configMap = new HashMap<>();
        } catch (Exception e) {
            logger.error("[ZS CRAFT] Failed to load config.yml", e);
            configMap = new HashMap<>();
        }
    }

    @SuppressWarnings("unchecked")
    public String getStringConfig(String path, String def) {
        try {
            String[] keys = path.split("\\.");
            Map<String, Object> current = configMap;
            for (int i = 0; i < keys.length - 1; i++) {
                current = (Map<String, Object>) current.get(keys[i]);
            }
            Object val = current.get(keys[keys.length - 1]);
            return val != null ? val.toString() : def;
        } catch (Exception e) {
            return def;
        }
    }

    public int getIntConfig(String path, int def) {
        try {
            return Integer.parseInt(getStringConfig(path, String.valueOf(def)));
        } catch (Exception e) {
            return def;
        }
    }

    public boolean getBooleanConfig(String path, boolean def) {
        try {
            return Boolean.parseBoolean(getStringConfig(path, String.valueOf(def)));
        } catch (Exception e) {
            return def;
        }
    }

    public ProxyServer getProxy() { return proxy; }
    public WhitelistStorage getWhitelistStorage() { return whitelistStorage; }
    public NetworkSyncServer getNetworkSyncServer() { return networkSyncServer; }
    public DiscordBotManager getDiscordBotManager() { return discordBotManager; }
    public String getActiveSyncToken() { return activeSyncToken; }
}
EOF

cat << 'EOF' > velocity/src/main/java/com/zscraft/velocity/DiscordBotManager.java
package com.zscraft.velocity;

import net.dv8tion.jda.api.EmbedBuilder;
import net.dv8tion.jda.api.JDA;
import net.dv8tion.jda.api.JDABuilder;
import net.dv8tion.jda.api.Permission;
import net.dv8tion.jda.api.entities.Guild;
import net.dv8tion.jda.api.entities.Member;
import net.dv8tion.jda.api.entities.Role;
import net.dv8tion.jda.api.entities.channel.concrete.TextChannel;
import net.dv8tion.jda.api.events.guild.GuildJoinEvent;
import net.dv8tion.jda.api.events.interaction.ModalInteractionEvent;
import net.dv8tion.jda.api.events.interaction.command.SlashCommandInteractionEvent;
import net.dv8tion.jda.api.events.interaction.component.ButtonInteractionEvent;
import net.dv8tion.jda.api.hooks.ListenerAdapter;
import net.dv8tion.jda.api.interactions.commands.build.Commands;
import net.dv8tion.jda.api.interactions.components.buttons.Button;
import net.dv8tion.jda.api.interactions.components.text.TextInput;
import net.dv8tion.jda.api.interactions.components.text.TextInputStyle;
import net.dv8tion.jda.api.interactions.modals.Modal;
import net.dv8tion.jda.api.requests.GatewayIntent;
import org.jetbrains.annotations.NotNull;
import org.slf4j.Logger;

import java.awt.Color;
import java.time.Instant;

public class DiscordBotManager extends ListenerAdapter {

    private final ZSCraftVelocity plugin;
    private final String botToken;
    private final Logger logger;
    private JDA jda;

    public DiscordBotManager(ZSCraftVelocity plugin, String botToken, Logger logger) {
        this.plugin = plugin;
        this.botToken = botToken;
        this.logger = logger;
    }

    private volatile boolean running = false;
    private Thread initThread;

    public void start() {
        running = true;
        initThread = new Thread(this::runConnectionLoop, "ZS-CRAFT-Discord-Init");
        initThread.setDaemon(true);
        initThread.start();
    }

    private void runConnectionLoop() {
        int attempt = 0;
        int maxAttempts = 30;

        while (running && attempt < maxAttempts) {
            attempt++;
            try {
                logger.info("[ZS CRAFT Bot] Connecting to Discord Gateway (Attempt {}/{})...", attempt, maxAttempts);
                jda = JDABuilder.createDefault(botToken)
                        .enableIntents(GatewayIntent.GUILD_MESSAGES, GatewayIntent.MESSAGE_CONTENT, GatewayIntent.GUILD_MEMBERS)
                        .addEventListeners(this)
                        .build();

                jda.awaitReady();

                logger.info("====================================================================");
                logger.info("[ZS CRAFT Bot] Connected successfully as {}! (Latency: {}ms)", jda.getSelfUser().getAsTag(), jda.getGatewayPing());
                logger.info("====================================================================");

                // Register Slash Commands Globally
                try {
                    jda.updateCommands().addCommands(
                            Commands.slash("sendpanel", "Sends the ZS CRAFT interactive Whitelist Panel into this channel")
                    ).queue(
                            success -> logger.info("[ZS CRAFT Bot] Successfully registered /sendpanel slash command globally!"),
                            error -> logger.warn("[ZS CRAFT Bot] Could not register global slash command: {}", error.getMessage())
                    );
                } catch (Exception ignored) {}

                // Register Slash Commands in all currently joined Guilds for instant activation
                for (Guild guild : jda.getGuilds()) {
                    try {
                        guild.updateCommands().addCommands(
                                Commands.slash("sendpanel", "Sends the ZS CRAFT interactive Whitelist Panel into this channel")
                        ).queue(
                                success -> logger.info("[ZS CRAFT Bot] Instant slash command registered in Discord server '{}' ({})", guild.getName(), guild.getId()),
                                error -> logger.warn("[ZS CRAFT Bot] Could not register in server '{}': {}", guild.getName(), error.getMessage())
                        );
                    } catch (Exception ignored) {}
                }

                // Automatic Panel Dispatch on Startup if panel-channel-id is configured
                String autoPanelChannel = plugin.getStringConfig("discord.panel-channel-id", "");
                if (!autoPanelChannel.isEmpty() && !autoPanelChannel.contains("123456789") && !autoPanelChannel.equals("0")) {
                    logger.info("[ZS CRAFT Bot] Auto-dispatching Whitelist Panel to configured channel ID: {}...", autoPanelChannel);
                    dispatchPanel(autoPanelChannel);
                } else {
                    logger.info("[ZS CRAFT Bot] Tip: Set 'discord.panel-channel-id' in config.yml, or type '/zscraft sendpanel <channel-id>' in Velocity console to post the panel!");
                }

                return; // Gateway connected!
            } catch (Exception e) {
                String errorMsg = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
                boolean isDns = errorMsg.contains("Temporary failure in name resolution") 
                             || errorMsg.contains("UnknownHostException") 
                             || errorMsg.contains("DNS resolution failed");

                if (isDns) {
                    logger.warn("[ZS CRAFT Bot] DNS resolution for discord.com failed on host VPS: {}", errorMsg);
                    logger.warn("[ZS CRAFT Bot] Self-healing active: Retrying in 10s... (Fix on Linux: add 'nameserver 8.8.8.8' to /etc/resolv.conf)");
                } else {
                    logger.warn("[ZS CRAFT Bot] Connection attempt {} failed: {}. Retrying in 10s...", attempt, errorMsg);
                }

                if (!running) break;

                try {
                    Thread.sleep(10000);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
        }

        if (running && (jda == null || jda.getStatus() != JDA.Status.CONNECTED)) {
            logger.error("[ZS CRAFT Bot] Could not connect to Discord after {} attempts. Check your bot token and VPS internet/DNS connection.", maxAttempts);
        }
    }

    public boolean dispatchPanel(String channelId) {
        if (jda == null || jda.getStatus() != JDA.Status.CONNECTED) {
            logger.error("[ZS CRAFT Bot] Cannot send panel: Discord bot is not connected yet.");
            return false;
        }

        try {
            TextChannel channel = jda.getTextChannelById(channelId.trim());
            if (channel == null) {
                logger.error("[ZS CRAFT Bot] ❌ Channel ID '{}' was not found! Make sure the bot is invited to that server and can view channels.", channelId);
                return false;
            }

            Member self = channel.getGuild().getSelfMember();
            if (!self.hasPermission(channel, Permission.VIEW_CHANNEL, Permission.MESSAGE_SEND, Permission.MESSAGE_EMBED_LINKS)) {
                logger.error("[ZS CRAFT Bot] ❌ Missing permissions in #{}! Bot needs 'View Channel', 'Send Messages', and 'Embed Links'.", channel.getName());
                return false;
            }

            String title = plugin.getStringConfig("discord.panel.title", "ZS CRAFT - Whitelist Verification");
            String desc = plugin.getStringConfig("discord.panel.description", "Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account.");
            String buttonText = plugin.getStringConfig("discord.panel.button-text", "📝 Whitelist Account");

            EmbedBuilder embed = new EmbedBuilder()
                    .setTitle(title)
                    .setDescription(desc + "\n\n*Supports both Java Edition and Bedrock Edition.*")
                    .setColor(new Color(0x5865F2))
                    .setFooter("ZS CRAFT System • Maker: ZSENPEX", jda.getSelfUser().getAvatarUrl());

            channel.sendMessageEmbeds(embed.build())
                    .setActionRow(Button.primary("whitelist_start_modal", buttonText))
                    .queue(
                            msg -> logger.info("§a[ZS CRAFT Bot] ✅ Successfully sent Whitelist Panel to #{} ({})! Message ID: {}", channel.getName(), channel.getId(), msg.getId()),
                            err -> logger.error("[ZS CRAFT Bot] Failed to send Whitelist Panel to #{}: {}", channel.getName(), err.getMessage())
                    );
            return true;
        } catch (Exception e) {
            logger.error("[ZS CRAFT Bot] Failed to dispatch panel to channel " + channelId, e);
            return false;
        }
    }

    @Override
    public void onGuildJoin(@NotNull GuildJoinEvent event) {
        try {
            event.getGuild().updateCommands().addCommands(
                    Commands.slash("sendpanel", "Sends the ZS CRAFT interactive Whitelist Panel into this channel")
            ).queue();
            logger.info("[ZS CRAFT Bot] Registered /sendpanel in newly joined server '{}'", event.getGuild().getName());
        } catch (Exception ignored) {}
    }

    @Override
    public void onSlashCommandInteraction(@NotNull SlashCommandInteractionEvent event) {
        if (event.getName().equals("sendpanel")) {
            Member member = event.getMember();
            boolean isAllowed = member != null && (
                    member.isOwner() || 
                    member.hasPermission(Permission.ADMINISTRATOR) || 
                    member.hasPermission(Permission.MANAGE_SERVER)
            );

            if (!isAllowed) {
                event.reply("❌ You need Administrator or Manage Server permissions to use this command!").setEphemeral(true).queue();
                return;
            }

            String title = plugin.getStringConfig("discord.panel.title", "ZS CRAFT - Whitelist Verification");
            String desc = plugin.getStringConfig("discord.panel.description", "Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account.");
            String buttonText = plugin.getStringConfig("discord.panel.button-text", "📝 Whitelist Account");

            EmbedBuilder embed = new EmbedBuilder()
                    .setTitle(title)
                    .setDescription(desc + "\n\n*Supports both Java Edition and Bedrock Edition.*")
                    .setColor(new Color(0x5865F2))
                    .setFooter("ZS CRAFT System • Maker: ZSENPEX", jda.getSelfUser().getAvatarUrl());

            event.getChannel().sendMessageEmbeds(embed.build())
                    .setActionRow(Button.primary("whitelist_start_modal", buttonText))
                    .queue(success -> {
                        event.reply("✅ ZS CRAFT Whitelist panel dispatched successfully!").setEphemeral(true).queue();
                    }, error -> {
                        event.reply("❌ Failed to send panel: " + error.getMessage()).setEphemeral(true).queue();
                    });
        }
    }

    @Override
    public void onButtonInteraction(@NotNull ButtonInteractionEvent event) {
        String buttonId = event.getComponentId();

        if (buttonId.equals("whitelist_start_modal")) {
            TextInput usernameInput = TextInput.create("minecraft_username", "Minecraft Username", TextInputStyle.SHORT)
                    .setPlaceholder("e.g. Notch, Alex, Steve")
                    .setMinLength(3)
                    .setMaxLength(16)
                    .setRequired(true)
                    .build();

            Modal modal = Modal.create("whitelist_username_modal", "Enter player username for whitelist")
                    .addActionRow(usernameInput)
                    .build();

            event.replyModal(modal).queue();
            return;
        }

        if (buttonId.startsWith("wl_choice_java:") || buttonId.startsWith("wl_choice_bedrock:")) {
            boolean isJava = buttonId.startsWith("wl_choice_java:");
            String baseUsername = buttonId.substring(buttonId.indexOf(":") + 1).trim();

            String platform = isJava ? "JAVA" : "BEDROCK";
            String finalUsername = baseUsername;

            if (!isJava) {
                String prefix = plugin.getStringConfig("whitelist.bedrock-prefix", ".");
                if (!finalUsername.startsWith(prefix)) {
                    finalUsername = prefix + finalUsername;
                }
            }

            plugin.addWhitelistPlayer(finalUsername, platform, event.getUser().getId(), event.getUser().getAsTag());

            String roleId = plugin.getStringConfig("whitelist.role-to-give", "");
            if (!roleId.isEmpty() && event.getGuild() != null && event.getMember() != null) {
                Role role = event.getGuild().getRoleById(roleId);
                if (role != null) {
                    event.getGuild().addRoleToMember(event.getMember(), role).queue();
                }
            }

            logToAdminChannel(event.getUser().getAsTag(), event.getUser().getId(), finalUsername, platform, isJava);

            int connectedPaper = plugin.getNetworkSyncServer().getConnectedCount();
            EmbedBuilder replyEmbed = new EmbedBuilder()
                    .setTitle("✅ ZS CRAFT Whitelist Successful!")
                    .setColor(new Color(0x57F287))
                    .setDescription(String.format("You are now whitelisted on **ZS CRAFT** as **%s** (%s)!\n\nSynchronized across **%d** connected Paper server(s).",
                            finalUsername, platform, connectedPaper))
                    .addField("Username", "`" + finalUsername + "`", true)
                    .addField("Platform", isJava ? "☕ Java Edition" : "🧱 Bedrock Edition", true)
                    .setFooter("ZS CRAFT • Maker: ZSENPEX", jda.getSelfUser().getAvatarUrl());

            event.editMessageEmbeds(replyEmbed.build())
                    .setComponents()
                    .queue();
        }
    }

    @Override
    public void onModalInteraction(@NotNull ModalInteractionEvent event) {
        if (event.getModalId().equals("whitelist_username_modal")) {
            String username = event.getValue("minecraft_username").getAsString().trim();

            if (!username.matches("^[a-zA-Z0-9_]{3,16}$")) {
                event.reply("❌ Invalid username! Minecraft usernames must be 3-16 characters (letters, numbers, underscores).")
                        .setEphemeral(true).queue();
                return;
            }

            EmbedBuilder embed = new EmbedBuilder()
                    .setTitle("ZS CRAFT - Select Your Edition")
                    .setColor(new Color(0xFEE75C))
                    .setDescription(String.format("Selected username: **%s**\n\nPlease choose your Minecraft platform:", username))
                    .setFooter("Bedrock will automatically have the configured prefix applied.");

            event.replyEmbeds(embed.build())
                    .addActionRow(
                            Button.success("wl_choice_java:" + username, "☕ Java Edition"),
                            Button.primary("wl_choice_bedrock:" + username, "🧱 Bedrock Edition")
                    )
                    .setEphemeral(true)
                    .queue();
        }
    }

    private void logToAdminChannel(String discordTag, String discordId, String username, String platform, boolean isJava) {
        String logChannelId = plugin.getStringConfig("discord.admin-log-channel-id", "");
        if (logChannelId.isEmpty() || jda == null) return;

        TextChannel channel = jda.getTextChannelById(logChannelId);
        if (channel == null) return;

        int connectedPaper = plugin.getNetworkSyncServer().getConnectedCount();

        EmbedBuilder logEmbed = new EmbedBuilder()
                .setTitle("📝 ZS CRAFT Whitelist Audit Log")
                .setColor(isJava ? new Color(0x3BA55D) : new Color(0xEB459E))
                .setTimestamp(Instant.now())
                .addField("Minecraft Username", "`" + username + "`", true)
                .addField("Platform", isJava ? "☕ Java Edition" : "🧱 Bedrock Edition", true)
                .addField("Discord Account", String.format("%s (<@%s>)", discordTag, discordId), false)
                .addField("Sync Status", String.format("✅ Dispatched to %d Paper server(s)", connectedPaper), false)
                .setFooter("ZS CRAFT Audit Log • Maker: ZSENPEX");

        channel.sendMessageEmbeds(logEmbed.build()).queue();
    }

    public long getGatewayPing() {
        return (jda != null && jda.getStatus() == JDA.Status.CONNECTED) ? jda.getGatewayPing() : -1;
    }

    public void shutdown() {
        running = false;
        if (initThread != null && initThread.isAlive()) {
            initThread.interrupt();
        }
        if (jda != null) {
            try {
                jda.shutdown();
            } catch (Exception ignored) {}
        }
    }
}
EOF

cat << 'EOF' > velocity/src/main/java/com/zscraft/velocity/NetworkSyncServer.java
package com.zscraft.velocity;

import org.slf4j.Logger;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.concurrent.CopyOnWriteArrayList;

public class NetworkSyncServer {

    private final ZSCraftVelocity plugin;
    private final String bindHost;
    private final int port;
    private final String syncToken;
    private final Logger logger;

    private ServerSocket serverSocket;
    private boolean running = false;
    private final CopyOnWriteArrayList<PaperClientHandler> connectedPaperClients = new CopyOnWriteArrayList<>();

    public NetworkSyncServer(ZSCraftVelocity plugin, String bindHost, int port, String syncToken, Logger logger) {
        this.plugin = plugin;
        this.bindHost = (bindHost == null || bindHost.trim().isEmpty()) ? "0.0.0.0" : bindHost.trim();
        this.port = port;
        this.syncToken = syncToken;
        this.logger = logger;
    }

    public void start() {
        running = true;
        Thread serverThread = new Thread(() -> {
            try {
                serverSocket = new ServerSocket();
                serverSocket.setReuseAddress(true);
                serverSocket.bind(new InetSocketAddress(InetAddress.getByName(bindHost), port));
                logger.info("====================================================================");
                logger.info("[ZS CRAFT Hub] Paper Socket Server successfully bound to {}:{}", bindHost, port);
                logger.info("[ZS CRAFT Hub] Ready to accept backend Paper connections with secret sync-token.");
                logger.info("====================================================================");

                while (running) {
                    try {
                        Socket socket = serverSocket.accept();
                        socket.setTcpNoDelay(true);
                        socket.setKeepAlive(true);
                        PaperClientHandler handler = new PaperClientHandler(socket);
                        new Thread(handler, "ZSCraft-PaperClient-" + socket.getRemoteSocketAddress()).start();
                    } catch (Exception e) {
                        if (!running) break;
                    }
                }
            } catch (Exception e) {
                logger.error("[ZS CRAFT Hub] Failed to bind sync server on {}:{} - Is port already in use or firewalled?", bindHost, port, e);
            }
        }, "ZSCraft-SocketServer");
        serverThread.setDaemon(true);
        serverThread.start();
    }

    public void stop() {
        running = false;
        try {
            if (serverSocket != null) serverSocket.close();
            for (PaperClientHandler client : connectedPaperClients) {
                client.close();
            }
            connectedPaperClients.clear();
        } catch (Exception ignored) {}
    }

    public int broadcastWhitelist(String username, String platform) {
        int count = 0;
        String packet = "WHITELIST_ADD:" + platform + ":" + username;
        for (PaperClientHandler client : connectedPaperClients) {
            if (client.isAuthenticated()) {
                client.send(packet);
                count++;
            }
        }
        return count;
    }

    public int getConnectedCount() {
        int count = 0;
        for (PaperClientHandler c : connectedPaperClients) {
            if (c.isAuthenticated()) count++;
        }
        return count;
    }

    private class PaperClientHandler implements Runnable {
        private final Socket socket;
        private PrintWriter out;
        private BufferedReader in;
        private boolean authenticated = false;
        private String serverName = "Unknown";

        public PaperClientHandler(Socket socket) {
            this.socket = socket;
        }

        @Override
        public void run() {
            try {
                out = new PrintWriter(socket.getOutputStream(), true);
                in = new BufferedReader(new InputStreamReader(socket.getInputStream()));

                String handshake = in.readLine();
                if (handshake != null && handshake.startsWith("AUTH ")) {
                    String[] parts = handshake.split(" ", 3);
                    if (parts.length >= 2) {
                        String clientToken = parts[1].trim();
                        if (clientToken.equals(syncToken)) {
                            this.authenticated = true;
                            if (parts.length == 3) {
                                this.serverName = parts[2].trim();
                            }
                            connectedPaperClients.add(this);
                            out.println("AUTH_OK");
                            logger.info("§a[ZS CRAFT Hub] Paper server '{}' ({}) authenticated successfully! (Total connected: {})",
                                    serverName, socket.getRemoteSocketAddress(), connectedPaperClients.size());
                        } else {
                            out.println("AUTH_FAIL:Key mismatch with Velocity");
                            logger.warn("[ZS CRAFT Hub] Connection rejected from {}! Token mismatch. Provided: '{}...', Expected: '{}...'",
                                    socket.getRemoteSocketAddress(),
                                    clientToken.substring(0, Math.min(6, clientToken.length())),
                                    syncToken.substring(0, Math.min(6, syncToken.length())));
                            close();
                            return;
                        }
                    }
                }

                String line;
                while ((line = in.readLine()) != null) {
                    if (line.equals("PING")) {
                        out.println("PONG");
                    }
                }
            } catch (Exception ignored) {
            } finally {
                connectedPaperClients.remove(this);
                if (authenticated) {
                    logger.info("[ZS CRAFT Hub] Paper server '{}' disconnected.", serverName);
                }
                close();
            }
        }

        public void send(String msg) {
            if (out != null) {
                out.println(msg);
            }
        }

        public boolean isAuthenticated() { return authenticated; }

        public void close() {
            try {
                if (socket != null && !socket.isClosed()) socket.close();
            } catch (Exception ignored) {}
        }
    }
}
EOF

cat << 'EOF' > velocity/src/main/java/com/zscraft/velocity/WhitelistStorage.java
package com.zscraft.velocity;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.reflect.TypeToken;
import org.slf4j.Logger;

import java.io.File;
import java.io.FileReader;
import java.io.FileWriter;
import java.lang.reflect.Type;
import java.nio.file.Path;
import java.util.concurrent.ConcurrentHashMap;

public class WhitelistStorage {

    private final Path dataDirectory;
    private final Logger logger;
    private final Gson gson = new GsonBuilder().setPrettyPrinting().create();
    private final ConcurrentHashMap<String, Entry> entries = new ConcurrentHashMap<>();

    public static class Entry {
        public String username;
        public String platform;
        public String discordId;
        public String discordTag;
        public long timestamp;

        public Entry(String username, String platform, String discordId, String discordTag) {
            this.username = username;
            this.platform = platform;
            this.discordId = discordId;
            this.discordTag = discordTag;
            this.timestamp = System.currentTimeMillis();
        }
    }

    public WhitelistStorage(Path dataDirectory, Logger logger) {
        this.dataDirectory = dataDirectory;
        this.logger = logger;
    }

    public void load() {
        File file = dataDirectory.resolve("whitelist.json").toFile();
        if (!file.exists()) return;

        try (FileReader reader = new FileReader(file)) {
            Type type = new TypeToken<ConcurrentHashMap<String, Entry>>() {}.getType();
            ConcurrentHashMap<String, Entry> loaded = gson.fromJson(reader, type);
            if (loaded != null) {
                entries.clear();
                entries.putAll(loaded);
                logger.info("[Storage] Loaded {} whitelisted player(s).", entries.size());
            }
        } catch (Exception e) {
            logger.error("[Storage] Failed to load whitelist.json", e);
        }
    }

    public void save() {
        File file = dataDirectory.resolve("whitelist.json").toFile();
        try (FileWriter writer = new FileWriter(file)) {
            gson.toJson(entries, writer);
        } catch (Exception e) {
            logger.error("[Storage] Failed to save whitelist.json", e);
        }
    }

    public void addPlayer(String username, String platform, String discordId, String discordTag) {
        entries.put(username.toLowerCase(), new Entry(username, platform, discordId, discordTag));
    }

    public boolean isWhitelisted(String username) {
        return entries.containsKey(username.toLowerCase());
    }

    public int getCount() {
        return entries.size();
    }
}
EOF

echo "Files generated for ZS CRAFT (by ZSENPEX). Building with Maven..."
mvn clean package -DskipTests

# Copy output JARs with ZS CRAFT naming
cp paper/target/ZSCraft-Paper.jar "$OUTPUT_DIR/ZSCraft-Paper.jar"
cp velocity/target/ZSCraft-Velocity.jar "$OUTPUT_DIR/ZSCraft-Velocity.jar"

# Also keep the lowercase aliases for backward compatibility
cp "$OUTPUT_DIR/ZSCraft-Paper.jar" "$OUTPUT_DIR/syncwhitelist-paper-1.0.0.jar"
cp "$OUTPUT_DIR/ZSCraft-Velocity.jar" "$OUTPUT_DIR/syncwhitelist-velocity-1.0.0.jar"

# Build all-in-one zip bundle
cd "$OUTPUT_DIR"
jar -cMf ZSCraft-All-Plugins.zip ZSCraft-Paper.jar ZSCraft-Velocity.jar
cp ZSCraft-All-Plugins.zip SyncWhitelist-All-Plugins.zip

echo "Build complete! JAR files are located in $OUTPUT_DIR:"
ls -lh "$OUTPUT_DIR"
