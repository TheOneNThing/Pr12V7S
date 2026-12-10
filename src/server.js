import mongoose from "mongoose";
import app from "./app.js";
import { config } from "./config/index.js";
import { connectDB } from "./config/db.js";

await connectDB();

const server = app.listen(config.port, "0.0.0.0", () => {
  console.log(`Сервер запущено на порту ${config.port} (${config.nodeEnv})`);
});

async function shutdown(signal) {
  console.log(`Отримано ${signal}, завершуємо роботу`);
  const timer = setTimeout(() => {
    console.error("Примусове завершення роботи через таймаут");
    process.exit(1);
  }, 10_000);
  timer.unref();

  server.close(async () => {
    try {
      await mongoose.disconnect();
      clearTimeout(timer);
      process.exit(0);
    } catch (err) {
      console.error("Помилка при закритті з'єднання з базою:", err);
      process.exit(1);
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  process.exit(1);
});