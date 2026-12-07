package com.zscraft.velocity.listener;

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
