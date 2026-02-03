import RankConfig from "../models/RankConfigModel.js";

// Initialize Default Ranks
export const seedRanks = async () => {
    try {
        const count = await RankConfig.countDocuments();
        if (count === 0) {
            const defaultRanks = [
                { rank: "A", name: "Associate", amount: 10000, percent: 0.10, order: 1 },
                { rank: "B", name: "Senior Associate", amount: 25000, percent: 0.20, order: 2 },
                { rank: "C", name: "Executive", amount: 50000, percent: 0.30, order: 3 },
                { rank: "D", name: "Senior Executive", amount: 125000, percent: 0.40, order: 4 },
                { rank: "E", name: "Director", amount: 350000, percent: 0.50, order: 5 },
                { rank: "F", name: "Senior Director", amount: 1000000, percent: 0.60, order: 6 },
                { rank: "G", name: "Vice President", amount: 2500000, percent: 0.70, order: 7 },
                { rank: "H", name: "President", amount: 5000000, percent: 0.75, order: 8 },
                { rank: "I", name: "Global Ambassador", amount: 10000000, percent: 0.80, order: 9 }
            ];
            await RankConfig.insertMany(defaultRanks);
            console.log("✅ Default Ranks Seeded");
        }
    } catch (error) {
        console.error("Seed Ranks Error:", error);
    }
};

// Get All Ranks
export const getAllRanks = async (req, res) => {
    try {
        const ranks = await RankConfig.find().sort({ order: 1 });
        res.json(ranks);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// Create Rank
export const createRank = async (req, res) => {
    try {
        const { rank, name, amount, percent, order } = req.body;
        const newRank = await RankConfig.create({ rank, name, amount, percent, order });
        res.json(newRank);
    } catch (error) {
        res.status(400).json({ message: "Error creating rank" });
    }
};

// Update Rank
export const updateRank = async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await RankConfig.findByIdAndUpdate(id, req.body, { new: true });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: "Error updating rank" });
    }
};

// Delete Rank
export const deleteRank = async (req, res) => {
    try {
        const { id } = req.params;
        await RankConfig.findByIdAndDelete(id);
        res.json({ message: "Rank deleted" });
    } catch (error) {
        res.status(400).json({ message: "Error deleting rank" });
    }
};
