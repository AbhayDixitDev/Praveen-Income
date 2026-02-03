import express from "express";
import { createDeposit } from "../controllers/DepositController.js";

const router = express.Router();

router.post("/deposit", createDeposit);

export default router;
