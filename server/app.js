import "dotenv/config";
import cors from "cors";
import express from "express";
import cron from "node-cron";
import { connectDb } from "./config/db.js";
import { errorHandler } from "./middleware/errorHandler.js";
import profileRoutes from "./routes/profileRoutes.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
app.use(
  cors({
    origin: clientUrl,
    credentials: true,
  })
);
app.use(express.json());

app.use("/api", profileRoutes);

app.use(errorHandler);

cron.schedule("0 * * * *", () => {
  /* hourly noop — MongoDB TTL on expiresAt removes stale reports */
});

async function main() {
  await connectDb();
  app.listen(PORT, () => {});
}

main().catch((err) => {
  process.stderr.write(String(err?.message || err) + "\n");
  process.exit(1);
});
