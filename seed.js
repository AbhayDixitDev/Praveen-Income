import mongoose from "mongoose";
import dotenv from "dotenv";
import { seedRanks } from "./controllers/RankConfigController.js";
import { seedSettings } from "./controllers/GlobalSettingsController.js";

dotenv.config();

const runSeeder = async () => {
    try {
        if (!process.env.MONGO_URL) {
            throw new Error("MONGO_URL not found in .env");
        }

        await mongoose.connect(process.env.MONGO_URL);
        console.log("🔥 Connected to DB for Seeding...");

        console.log(">> Seeding Global Settings...");
        await seedSettings();

        console.log(">> Seeding Ranks...");
        await seedRanks();

        console.log("✅ Seeding Complete!");
        process.exit(0);
    } catch (error) {
        console.error("❌ Seeding Failed:", error);
        process.exit(1);
    }
};

runSeeder();
