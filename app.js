import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import UserRoutes from "./routes/UserRoutes.js";
import depositRoutes from "./routes/DepositRoute.js";
import RankCheckRoute from "./routes/RankCheckRoute.js";
import withdrawalRoutes from "./routes/WithdrawalRoute.js";
import rankConfigRoutes from "./routes/RankConfigRoute.js";
import globalSettingsRoutes from "./routes/GlobalSettingsRoute.js";
import { addDailyROI } from "./controllers/DepositController.js";
import { processRanks } from "./controllers/RankController.js";
import { seedRanks } from "./controllers/RankConfigController.js";
import { seedSettings } from "./controllers/GlobalSettingsController.js";


// import "./service/cron.js";
// import "./service/DailyRois.js";

dotenv.config();
connectDB();

const app = express();
app.use(express.json());


await seedSettings(); // Seed Global Settings
await seedRanks(); // Seed Ranks
await addDailyROI();
await processRanks();

app.use("/api/auth", UserRoutes);
app.use("/api", depositRoutes);
app.use("/api", withdrawalRoutes);
app.use("/api", rankConfigRoutes);
app.use("/api", globalSettingsRoutes);
app.use("/api/rank", RankCheckRoute);


const port = process.env.PORT || 8000


app.listen(port, () => {
  console.log(`SERVER IS RUNNING ON ${port} PORT`);
}
);
