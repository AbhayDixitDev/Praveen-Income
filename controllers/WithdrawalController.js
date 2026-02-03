import Withdrawal from "../models/WithdrawalModel.js";
import User from "../models/UserModel.js";
import { getEffectiveSettings } from "./GlobalSettingsController.js";

// REQUEST WITHDRAWAL
export const requestWithdrawal = async (req, res) => {
    try {
        const { userId, amount, walletAddress } = req.body;

        // 🌍 FETCH SETTINGS
        const settings = await getEffectiveSettings();
        const WITHDRAWAL_MIN = settings.withdrawalMin;
        const WITHDRAWAL_FEE_PERCENT = settings.withdrawalFeePercent;

        if (!userId || !amount || !walletAddress) {
            return res.status(400).json({ message: "All fields are required" });
        }

        if (amount < WITHDRAWAL_MIN) {
            return res.status(400).json({ message: `Minimum withdrawal is ${WITHDRAWAL_MIN}` });
        }

        if (amount % 10 !== 0) {
            return res.status(400).json({ message: "Amount must be a multiple of 10" });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        if (user.wallet.balance < amount) {
            return res.status(400).json({ message: "Insufficient balance" });
        }

        // DEDUCT BALANCE
        user.wallet.balance -= amount;
        user.markModified("wallet");
        await user.save();

        // CALCULATE FEE
        const fee = amount * WITHDRAWAL_FEE_PERCENT;
        const netAmount = amount - fee;

        // CREATE WITHDRAWAL
        const withdrawal = await Withdrawal.create({
            userId,
            amount,
            fee,
            netAmount,
            walletAddress,
            status: "PENDING",
            adminNote: "Requested by user"
        });

        res.json({
            message: "Withdrawal request submitted successfully",
            withdrawal
        });

    } catch (error) {
        console.error("Withdrawal Error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// GET USER WITHDRAWALS
export const getUserWithdrawals = async (req, res) => {
    try {
        const { userId } = req.params;
        const withdrawals = await Withdrawal.find({ userId }).sort({ createdAt: -1 });
        res.json(withdrawals);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};
