package com.zscraft.velocity.command;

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
                source.sendMessage(Component.text(
                        "[SyncWhitelist] " + name + " is " + (isListed ? "WHITELISTED (Allowed)" : "NOT WHITELISTED (Blocked)"),
                        isListed ? NamedTextColor.GREEN : NamedTextColor.RED));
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
