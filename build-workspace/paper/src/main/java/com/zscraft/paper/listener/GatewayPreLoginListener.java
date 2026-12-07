package com.zscraft.paper.listener;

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

/**
 * Intercepts every player attempting to join the Paper 26.2 server on AsyncPlayerPreLoginEvent.
 * If the player is NOT on the whitelist, they are blocked immediately before spawning
 * and presented with the customizable Discord invite kick message!
 */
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
            return; // Whitelist bouncer is disabled in config.yml
        }

        String username = event.getName();

        // Check if player is whitelisted
        if (whitelist.isWhitelisted(username)) {
            logger.info("[SyncWhitelist Gateway] ALLOWED whitelisted player '{}' ({}) -> Joining Paper server.",
                    username, event.getUniqueId());
            event.allow();
            return;
        }

        // PLAYER IS NOT WHITELISTED -> BLOCK AT PRE-LOGIN GATEWAY
        logger.warn("[SyncWhitelist Gateway] BLOCKED unwhitelisted player '{}' from joining Paper server.", username);

        // Build the Minecraft Disconnect Screen with Discord Link
        Component kickMessage = buildKickMessage();
        event.disallow(AsyncPlayerPreLoginEvent.Result.KICK_WHITELIST, kickMessage);
    }

    /**
     * Constructs the Adventure Component kick screen using config values.
     */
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
