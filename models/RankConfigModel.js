import mongoose from "mongoose";

const rankConfigSchema = new mongoose.Schema({
    rank: { type: String, required: true, unique: true }, // e.g., "A"
    name: { type: String, required: true }, // e.g., "Associate"
    amount: { type: Number, required: true }, // Required Business
    percent: { type: Number, required: true }, // Rank Income Percent
    order: { type: Number, default: 0 } // For sorting priority
}, { timestamps: true });

export default mongoose.model("RankConfig", rankConfigSchema);
