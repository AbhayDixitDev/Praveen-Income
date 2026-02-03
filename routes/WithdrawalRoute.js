import express from "express";
import { requestWithdrawal, getUserWithdrawals } from "../controllers/WithdrawalController.js";

const router = express.Router();

router.post("/withdraw", requestWithdrawal);
router.get("/withdrawals/:userId", getUserWithdrawals);

export default router;
