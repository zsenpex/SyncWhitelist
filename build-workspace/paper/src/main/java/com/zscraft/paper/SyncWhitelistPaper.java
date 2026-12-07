package com.zscraft.paper;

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

        // 1. Ensure config.yml exists and load it
        saveDefaultConfig();
        reloadConfig();

        // 2. Initialize JSON Whitelist Storage
        whitelistStorage = new WhitelistStorage(getDataFolder().toPath(), logger);
        whitelistStorage.load();
        logger.info("[SyncWhitelist] Loaded {} whitelisted player(s) from whitelist.json.", whitelistStorage.size());

        // 3. Register Gateway PreLogin Listener (Blocks unwhitelisted players before entering world)
        gatewayListener = new GatewayPreLoginListener(this, whitelistStorage, logger);
        getServer().getPluginManager().registerEvents(gatewayListener, this);
        logger.info("[SyncWhitelist] Registered AsyncPlayerPreLoginEvent Gateway: unwhitelisted players will see Discord kick screen.");

        // 4. Register In-game and Console /syncwhitelist command (aliases: /zscraft, /swl)
        SyncWhitelistCommand commandExecutor = new SyncWhitelistCommand(this, whitelistStorage);
        PluginCommand command = getCommand("syncwhitelist");
        if (command != null) {
            command.setExecutor(commandExecutor);
            command.setTabCompleter(commandExecutor);
            logger.info("[SyncWhitelist] Registered /syncwhitelist (aliases: /zscraft, /swl) command.");
        } else {
            logger.warn("[SyncWhitelist] Could not register /syncwhitelist command in plugin.yml!");
        }

        // 5. Initialize Discord Bot (JDA 5.2.1) asynchronously so Paper's main thread never blocks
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

    public WhitelistStorage getWhitelistStorage() {
        return whitelistStorage;
    }

    public DiscordBotManager getDiscordBotManager() {
        return discordBotManager;
    }
}
