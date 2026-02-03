import Deposit from "../models/DepositModel.js";
import User from "../models/UserModel.js";
import IncomeLedger from "../models/IncomeLedgerModel.js";
import { getEffectiveSettings } from "./GlobalSettingsController.js";

/* ================================
   DAILY ROI PERCENT LOGIC (DYNAMIC)
================================ */
const getDailyROI = (amount, packages) => {
  // packages is Mongoose Map or Object.
  // If it's a Map, use .get(), else direct access
  const getPkg = (key) => packages instanceof Map ? packages.get(key) : packages[key];

  const assoc = getPkg('ASSOCIATE');
  const sr_assoc = getPkg('SENIOR_ASSOCIATE');
  const exec = getPkg('EXECUTIVE');
  const roller = getPkg('HIGH_ROLLER');

  if (assoc && amount >= assoc.min && amount <= assoc.max) return assoc.roi;
  if (sr_assoc && amount >= sr_assoc.min && amount <= sr_assoc.max) return sr_assoc.roi;
  if (exec && amount >= exec.min && amount <= exec.max) return exec.roi;
  if (roller && amount >= roller.min) return roller.roi;

  return 0;
};

/* ================================
   CREATE DEPOSIT
================================ */
export const createDeposit = async (req, res) => {
  try {
    const { userId, amount } = req.body;

    // 🌍 FETCH SETTINGS
    const settings = await getEffectiveSettings();
    const ROI_PACKAGES = settings.roiPackages;
    const WORKING_CAP_MULTIPLIER = settings.workingCap;
    const ROI_CAP_MULTIPLIER = settings.roiCap;

    const roi = getDailyROI(amount, ROI_PACKAGES);
    if (!roi) return res.status(400).json({ message: "Invalid deposit amount" });

    const dailyProfit = amount * roi;

    const depositsCount = await Deposit.countDocuments({ userId });

    const deposit = await Deposit.create({
      userId,
      amount,
      dailyProfit,
      isActive: depositsCount === 0 ? true : false,
    });

    const user = await User.findById(userId);
    user.totalDeposit = (user.totalDeposit || 0) + amount; // Update Active Deposit

    // 5% DIRECT REFERRAL BONUS
    if (user.referredBy) {
      const referrer = await User.findById(user.referredBy);
      if (referrer) {
        // CHECK WORKING CAP (5X)
        const currentWorkingIncome = referrer.workingIncomeTotal || 0;
        const maxWorkingIncome = (referrer.totalDeposit || 0) * WORKING_CAP_MULTIPLIER;

        if (currentWorkingIncome < maxWorkingIncome) {
          let bonus = amount * 0.05;

          // Adjust if hitting cap
          if (currentWorkingIncome + bonus > maxWorkingIncome) {
            bonus = maxWorkingIncome - currentWorkingIncome;
          }

          if (bonus > 0) {
            referrer.wallet.balance += bonus;
            referrer.wallet.referralIncome = (referrer.wallet.referralIncome || 0) + bonus;
            referrer.workingIncomeTotal = (referrer.workingIncomeTotal || 0) + bonus;
            referrer.markModified("wallet");
            await referrer.save();

            await IncomeLedger.create({
              fromUser: user._id,
              toUser: referrer._id,
              amount: bonus,
              type: "REFERRAL",
              status: "credited",
              depositId: deposit._id,
              note: `5% referral bonus from ${user.name}`,
              currency: "INR",
            });
          }
        }
      }
    }

    // FIRST DAY ROI CREDIT (IMMEDIATE)
    // CHECK ROI CAP (2X)
    const currentRoiIncome = user.roiIncomeTotal || 0;
    const maxRoiIncome = (user.totalDeposit || 0) * ROI_CAP_MULTIPLIER;

    if (currentRoiIncome < maxRoiIncome) {
      let profitToCredit = dailyProfit;

      if (currentRoiIncome + profitToCredit > maxRoiIncome) {
        profitToCredit = maxRoiIncome - currentRoiIncome;
      }

      if (profitToCredit > 0) {
        user.wallet.balance += profitToCredit;
        user.wallet.DailyIncome = (user.wallet.DailyIncome || 0) + profitToCredit;
        user.roiIncomeTotal = (user.roiIncomeTotal || 0) + profitToCredit;
        user.markModified("wallet");
        await user.save();

        await IncomeLedger.create({
          fromUser: user._id,
          toUser: user._id,
          amount: profitToCredit,
          type: "DAILYINCOME",
          status: "credited",
          depositId: deposit._id,
          note: `Daily ROI credited`,
          currency: "INR",
        });
      }
    }

    // 🔥 OPTIMIZATION: BUBBLE UP BUSINESS VOLUME
    const updateUplineBusiness = async (currentUserId, amount) => {
      try {
        // Re-fetch to ensure we have fresh data
        let currentUser = await User.findById(currentUserId);

        // Loop up the chain
        while (currentUser && currentUser.referredBy) {
          // console.log(`DEBUG: Bubbling ${amount} to ${currentUser.referredBy} from ${currentUser.name}`);

          await User.findByIdAndUpdate(currentUser.referredBy, {
            $inc: { teamBusiness: amount }
          });

          // Move UP
          currentUser = await User.findById(currentUser.referredBy);
        }
      } catch (err) {
        console.error("Bubbling Error:", err);
      }
    };

    // Await it to ensure test sees the updates
    await updateUplineBusiness(userId, amount);

    res.json({ message: "Deposit Successful", dailyProfit });
  } catch (error) {
    console.error("Deposit Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================================
   CRON JOB FUNCTION
   DAILY ROI + NESTED LEVEL INCOME
================================ */
export const addDailyROI = async () => {
  try {
    // 🌍 FETCH SETTINGS
    const settings = await getEffectiveSettings();
    const ROI_CAP_MULTIPLIER = settings.roiCap;
    const WORKING_CAP_MULTIPLIER = settings.workingCap;
    const LEVEL_INCOME_PERCENT = settings.levelIncomePercent; // Map

    const deposits = await Deposit.find({ isActive: true });

    for (const dep of deposits) {
      const depositor = await User.findById(dep.userId);
      if (!depositor) continue;

      // CHECK ROI CAP (2X)
      const currentRoiIncome = depositor.roiIncomeTotal || 0;
      const maxRoiIncome = (depositor.totalDeposit || 0) * ROI_CAP_MULTIPLIER;

      if (currentRoiIncome < maxRoiIncome) {
        let profitToCredit = dep.dailyProfit;
        if (currentRoiIncome + profitToCredit > maxRoiIncome) {
          profitToCredit = maxRoiIncome - currentRoiIncome;
        }

        if (profitToCredit > 0) {
          // 1️⃣ DAILY ROI
          depositor.wallet.balance += profitToCredit;
          depositor.wallet.DailyIncome = (depositor.wallet.DailyIncome || 0) + profitToCredit;
          depositor.roiIncomeTotal = (depositor.roiIncomeTotal || 0) + profitToCredit;
          depositor.markModified("wallet");
          await depositor.save();

          await IncomeLedger.create({
            fromUser: depositor._id,
            toUser: depositor._id,
            amount: profitToCredit,
            type: "DAILYINCOME",
            status: "credited",
            depositId: dep._id,
            note: `Daily ROI credited (Cron)`,
            currency: "INR",
          });

          // 2️⃣ NESTED LEVEL INCOME
          const processUpline = async (currentUserId, currentLevel, maxDirects = 11) => {
            if (!currentUserId || currentLevel > 40) return;

            const upline = await User.findById(currentUserId);
            if (!upline) return;

            // WORKING CAP CHECK (5X)
            const currentWorkingIncome = upline.workingIncomeTotal || 0;
            const maxWorkingIncome = (upline.totalDeposit || 0) * WORKING_CAP_MULTIPLIER;

            if (currentWorkingIncome >= maxWorkingIncome) return; // Cap Reached

            const directRefCount = await User.countDocuments({ referredBy: upline._id });

            // Minimum Directs per level AND Direct Business Check
            let minDirectRequired;
            if (currentLevel === 1) minDirectRequired = 1;
            else if (currentLevel === 2) minDirectRequired = 2;
            else if (currentLevel === 3) minDirectRequired = 3;
            else if (currentLevel === 4) minDirectRequired = 4;
            else if (currentLevel >= 5 && currentLevel <= 10) minDirectRequired = 6;
            else if (currentLevel >= 11 && currentLevel <= 30) minDirectRequired = 8;
            else minDirectRequired = 11;

            if (directRefCount < minDirectRequired) return;

            // Percent per level (Using Map from Settings)
            const getPercent = (lvl) => LEVEL_INCOME_PERCENT instanceof Map ? LEVEL_INCOME_PERCENT.get(lvl.toString()) : LEVEL_INCOME_PERCENT[lvl];

            let percent = getPercent(currentLevel);

            // Fallback for ranges if not explicit
            if (percent === undefined) {
              if (currentLevel >= 5 && currentLevel <= 10) percent = getPercent(5);
              else if (currentLevel >= 11 && currentLevel <= 30) percent = getPercent(11);
              else if (currentLevel >= 31 && currentLevel <= 40) percent = getPercent(31);
            }

            if (!percent) return;

            let income = dep.dailyProfit * percent;

            // Apply Working Cap Logic to Income Amount
            if (currentWorkingIncome + income > maxWorkingIncome) {
              income = maxWorkingIncome - currentWorkingIncome;
            }

            if (income > 0) {
              upline.wallet.balance += income;
              upline.wallet.levelIncome = (upline.wallet.levelIncome || 0) + income;
              upline.workingIncomeTotal = (upline.workingIncomeTotal || 0) + income;
              upline.markModified("wallet");
              await upline.save();

              await IncomeLedger.create({
                fromUser: depositor._id,
                toUser: upline._id,
                amount: income,
                type: "LEVELINCOME",
                status: "credited",
                depositId: dep._id,
                note: `Level ${currentLevel} income from ${depositor.name}`,
                currency: "INR",
              });
            }

            await processUpline(upline.referredBy, currentLevel + 1, maxDirects);
          };

          await processUpline(depositor.referredBy, 1, 11);
        }
      }
    }

    console.log("✅ Cron Finished: Daily ROI + Nested Level Income Added");
  } catch (error) {
    console.error("❌ Error in Cron:", error);
  }
};
