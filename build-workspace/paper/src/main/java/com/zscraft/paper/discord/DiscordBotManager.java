package com.zscraft.paper.discord;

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

/**
 * Handles all Discord interactions using JDA 5.2.1 for Paper 26.2.
 * Auto-sends the verification panel on every startup/restart, and
 * writes verified players directly to plugins/SyncWhitelist/whitelist.json.
 */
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

            // Register Slash Commands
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
                    } else {
                        logger.warn("[SyncWhitelist Bot] Configured panel-channel-id '{}' was not found in guild '{}'",
                                panelChannelId, guild.getName());
                    }
                }
            } else {
                logger.warn("[SyncWhitelist Bot] Guild ID '{}' not found! Verify discord.guild-id in config.yml.", guildId);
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
        String desc = plugin.getStringConfig("discord.panel.description",
                "Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account.");
        String buttonText = plugin.getStringConfig("discord.panel.button-label", "📝 Whitelist Account");

        EmbedBuilder eb = new EmbedBuilder()
                .setTitle(title)
                .setDescription(desc + "\n\n" +
                        "**Features:**\n" +
                        "• Instant automated whitelist access\n" +
                        "• Java & Bedrock (Geyser/Floodgate) support\n" +
                        "• No manual staff approval needed")
                .setColor(new Color(0x5865F2))
                .setThumbnail(channel.getGuild() != null ? channel.getGuild().getIconUrl() : null)
                .setFooter("SyncWhitelist Paper 26.2 • Maker: ZSENPEX", null)
                .setTimestamp(Instant.now());

        channel.sendMessageEmbeds(eb.build())
                .addActionRow(Button.primary("zscraft_open_modal", buttonText))
                .queue(
                        msg -> logger.info("[SyncWhitelist Bot] Whitelist panel posted to #{} (Message ID: {})",
                                channel.getName(), msg.getId()),
                        err -> logger.error("[SyncWhitelist Bot] Failed to post panel to #{}: {}",
                                channel.getName(), err.getMessage())
                );
    }

    private void sendPanelEmbed(SlashCommandInteractionEvent event) {
        String title = plugin.getStringConfig("discord.panel.title", "ZS CRAFT - Whitelist Verification");
        String desc = plugin.getStringConfig("discord.panel.description",
                "Welcome to ZS CRAFT! Click the button below to link and whitelist your Minecraft account.");
        String buttonText = plugin.getStringConfig("discord.panel.button-label", "📝 Whitelist Account");

        EmbedBuilder eb = new EmbedBuilder()
                .setTitle(title)
                .setDescription(desc + "\n\n" +
                        "**Features:**\n" +
                        "• Instant automated whitelist access\n" +
                        "• Java & Bedrock (Geyser/Floodgate) support\n" +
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

                event.reply("✅ **Success!** Your account **" + finalName + "** (" + platform + ") is now whitelisted!\n" +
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
            guild.retrieveMemberById(userId).queue(
                    member -> guild.addRoleToMember(member, role).queue(),
                    err -> {}
            );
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
