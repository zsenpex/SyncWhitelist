package com.zscraft.paper.command;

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
