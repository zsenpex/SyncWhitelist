package com.zscraft.velocity;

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

        // 1. Ensure config.yml exists and load it
        loadConfiguration();

        // 2. Initialize JSON Whitelist Storage
        whitelistStorage = new WhitelistStorage(dataDirectory, logger);
        whitelistStorage.load();
        logger.info("[SyncWhitelist] Loaded {} whitelisted player(s) from whitelist.json.", whitelistStorage.size());

        // 3. Register Gateway Login Listener (Blocks unwhitelisted players at the proxy!)
        gatewayListener = new GatewayLoginListener(this, whitelistStorage, logger);
        proxy.getEventManager().register(this, gatewayListener);
        logger.info("[SyncWhitelist] Registered Gateway Login Listener: unwhitelisted players will see Discord kick screen.");

        // 4. Register In-game and Console /zscraft and /syncwhitelist command
        ZSCraftCommand cmd = new ZSCraftCommand(this, whitelistStorage, logger);
        proxy.getCommandManager().register(
                proxy.getCommandManager().metaBuilder("syncwhitelist").aliases("zscraft", "swl").build(),
                cmd
        );
        logger.info("[SyncWhitelist] Registered /syncwhitelist (aliases: /zscraft, /swl) command.");

        // 5. Initialize Discord Bot (JDA 5.2.1)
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
        String[] parts = path.split("\\.");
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
