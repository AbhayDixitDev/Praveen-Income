import mongoose from "mongoose";

const withdrawalSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },       // Requested Amount
    fee: { type: Number, required: true },          // 10% Deduction
    netAmount: { type: Number, required: true },    // Payable Amount

    walletAddress: { type: String, required: true }, // BEP-20 Address

    status: {
        type: String,
        enum: ["PENDING", "APPROVED", "REJECTED"],
        default: "PENDING"
    },

    txHash: { type: String }, // Blockchain Transaction Hash
    adminNote: { type: String }

}, { timestamps: true });

export default mongoose.model("Withdrawal", withdrawalSchema);
