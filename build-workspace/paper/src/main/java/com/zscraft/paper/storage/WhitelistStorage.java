package com.zscraft.paper.storage;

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

/**
 * Manages whitelisted players in plugins/SyncWhitelist/whitelist.json.
 * Uses case-insensitive lookups for instant O(1) pre-login gateway checks.
 */
public class WhitelistStorage {

    public static class Entry {
        public String username;
        public String discordId;
        public String discordTag;
        public String platform; // "JAVA" or "BEDROCK"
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
            save(); // Create empty whitelist.json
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
