import mongoose from "mongoose";
import {
    ROI_CAP_MULTIPLIER,
    WORKING_CAP_MULTIPLIER,
    WITHDRAWAL_MIN,
    WITHDRAWAL_FEE_PERCENT,
    ROI_PACKAGES,
    LEVEL_INCOME_PERCENT,
    RANK_CRITERIA
} from "../config/constants.js";

const globalSettingsSchema = new mongoose.Schema({
    // ROI & Caps
    roiCap: { type: Number, default: ROI_CAP_MULTIPLIER },
    workingCap: { type: Number, default: WORKING_CAP_MULTIPLIER },

    // Withdrawal
    withdrawalMin: { type: Number, default: WITHDRAWAL_MIN },
    withdrawalFeePercent: { type: Number, default: WITHDRAWAL_FEE_PERCENT },

    // ROI Packages (Array of Objects)
    roiPackages: {
        type: Map,
        of: new mongoose.Schema({
            min: Number,
            max: Number,
            roi: Number
        }, { _id: false }),
        default: ROI_PACKAGES
    },

    // Level Income (Map Level -> Percent)
    levelIncomePercent: {
        type: Map,
        of: Number,
        default: LEVEL_INCOME_PERCENT
    },

    // Rank Criteria
    rankCriteria: {
        type: Map,
        of: Number,
        default: RANK_CRITERIA
    }

}, { timestamps: true });

export default mongoose.model("GlobalSettings", globalSettingsSchema);
