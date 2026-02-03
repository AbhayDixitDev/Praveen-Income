import express from "express";
import { createRank, getAllRanks, updateRank, deleteRank } from "../controllers/RankConfigController.js";

const router = express.Router();

router.get("/ranks", getAllRanks);
router.post("/ranks", createRank);
router.put("/ranks/:id", updateRank);
router.delete("/ranks/:id", deleteRank);

export default router;
