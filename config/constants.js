export const ROI_CAP_MULTIPLIER = 2.0;
export const WORKING_CAP_MULTIPLIER = 5.0;
export const WITHDRAWAL_MIN = 10;
export const WITHDRAWAL_FEE_PERCENT = 0.10;

export const ROI_PACKAGES = {
    ASSOCIATE: { min: 50, max: 500, roi: 0.0033 },
    SENIOR_ASSOCIATE: { min: 600, max: 1000, roi: 0.004 },
    EXECUTIVE: { min: 1100, max: 2500, roi: 0.005 },
    HIGH_ROLLER: { min: 2600, max: Infinity, roi: 0.006 },
};

export const LEVEL_INCOME_PERCENT = {
    1: 0.10,
    2: 0.07,
    3: 0.05,
    4: 0.03,
    5: 0.02, // 5-10
    11: 0.01, // 11-30
    31: 0.005, // 31-40
};

export const RANK_CRITERIA = {
    DIRECT_BUSINESS_REQ: 1100,
    MIN_DIRECTS_REQ: 11,
};
