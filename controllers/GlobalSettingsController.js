import GlobalSettings from "../models/GlobalSettingsModel.js";

// CACHE SETTINGS (InMemory for Performance)
let cachedSettings = null;
let lastFetchTime = 0;
const CACHE_TTL = 60000; // 1 minute

// 1. Get Settings (Internal Helper)
export const getEffectiveSettings = async () => {
    const now = Date.now();
    if (cachedSettings && (now - lastFetchTime < CACHE_TTL)) {
        return cachedSettings;
    }

    let settings = await GlobalSettings.findOne();
    if (!settings) {
        settings = await GlobalSettings.create({}); // Create default
    }

    cachedSettings = settings;
    lastFetchTime = now;
    return settings;
};

// 2. Clear Cache (Helper)
export const clearSettingsCache = () => {
    cachedSettings = null;
    lastFetchTime = 0;
};


// 3. API: Get Settings
export const getSettings = async (req, res) => {
    try {
        const settings = await getEffectiveSettings();
        res.json(settings);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// 4. API: Update Settings
export const updateSettings = async (req, res) => {
    try {
        const updateData = req.body;

        // Find and Update
        const settings = await GlobalSettings.findOneAndUpdate({}, updateData, { new: true, upsert: true });

        // Clear Cache
        clearSettingsCache();

        res.json({ message: "Settings updated", settings });
    } catch (error) {
        console.error("Update Settings Error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// 5. Seeder (Called on startup)
export const seedSettings = async () => {
    try {
        const count = await GlobalSettings.countDocuments();
        if (count === 0) {
            await GlobalSettings.create({});
            console.log("✅ Default Global Settings Seeded");
        }
    } catch (error) {
        console.error("Seed Settings Error:", error);
    }
};
