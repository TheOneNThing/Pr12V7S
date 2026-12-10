import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import mongoose from "mongoose";
import { config } from "./config/index.js";
import docsRoutes from "../docs/docsRoutes.js";
import routes from "./routes/index.js";
import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, "../public");

const app = express();

if (config.isProduction) {
  app.set("trust proxy", 1);
}

app.use(docsRoutes);
app.use(helmet());

let corsOptions;
if (config.corsOrigins.length > 0) {
  corsOptions = { origin: config.corsOrigins };
} else if (config.isProduction) {
  corsOptions = { origin: false };
}
app.use(cors(corsOptions));

app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  if (!isDbConnected) {
    return res.status(503).json({ status: "error", db: "disconnected" });
  }
  return res.status(200).json({
    status: "ok",
    db: "connected",
    uptime: process.uptime(),
  });
});

app.use("/api", routes);
app.use(express.static(publicDir));
app.use(notFound);
app.use(errorHandler);

export default app;