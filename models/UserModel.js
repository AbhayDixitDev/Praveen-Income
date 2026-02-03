import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,

  referralCode: String,

  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },

  // 🔥 NEW FIELDS FOR RANK SYSTEM
  rank: {
    type: String,
    default: "none"
  },

  selfBusiness: {
    type: Number,
    default: 0
  },

  totalBusiness: {
    type: Number,
    default: 0
  },

  wallet: {
    balance: { type: Number, default: 0 },
    DailyIncome: { type: Number, default: 0 },
    referralIncome: { type: Number, default: 0 },
    levelIncome: { type: Number, default: 0 },
    rankIncome: { type: Number, default: 0 } // 🔥 new
  },

  // 🔥 CAPPING TRACKING
  roiIncomeTotal: { type: Number, default: 0 }, // Tracks 2x Limit
  workingIncomeTotal: { type: Number, default: 0 }, // Tracks 5x Limit
  totalDeposit: { type: Number, default: 0 }, // Active total deposit


  // 🔥 NEW OPTIMIZATIONS
  teamBusiness: { type: Number, default: 0 }, // Pre-aggregated downline business

}, { timestamps: true });

// 🔥 INDEXES FOR SCALABILITY
userSchema.index({ referralCode: 1 }, { unique: true });
userSchema.index({ referredBy: 1 });
userSchema.index({ rank: 1 });


export default mongoose.model("User", userSchema);
