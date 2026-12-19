import "dotenv/config";
import cors from "cors";
import express from "express";
import morgan from "morgan";
import { connectDatabase } from "./config/db.js";
import { authRouter } from "./routes/auth.js";
import { learningRouter } from "./routes/learning.js";

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || true, credentials: true }));
app.use(express.json({ limit: "5mb" }));
app.use(morgan("dev"));

app.use("/api/auth", authRouter);
app.use("/api", learningRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

await connectDatabase();
app.listen(port, () => {
  console.log(`CogniSphere database API running on http://localhost:${port}`);
});
