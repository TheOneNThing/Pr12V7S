import app from "./app.js";
import { config } from "./config/index.js";
import { connectDB } from "./config/db.js";

try {
  await connectDB();
  app.listen(config.port, () => {
    console.log(`Сервер запущено: http://localhost:${config.port}`);
  });
} catch (err) {
  console.error("Не вдалося запустити сервер:", err.message);
  process.exit(1);
}