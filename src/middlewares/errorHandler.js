import { config } from "../config/index.js";
import { AppError } from "../utils/AppError.js";

export function errorHandler(err, _req, res, _next) {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      error: { message: "Некоректний формат JSON у тілі запиту" },
    });
  }

  if (err?.type === "entity.too.large" || err?.status === 413) {
    return res.status(413).json({
      error: { message: "Перевищено допустимий розмір тіла запиту" },
    });
  }

  if (err?.name === "ValidationError" && err?.errors) {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      error: { message: "Помилка валідації даних", details },
    });
  }

  if (err?.name === "CastError") {
    return res.status(400).json({
      error: { message: "Некоректний формат параметра або ідентифікатора" },
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      error: { message: "Запис із такими унікальними даними вже існує" },
    });
  }

  if (err instanceof AppError) {
    const errorObj = { message: err.message };
    if (err.details) errorObj.details = err.details;
    return res.status(err.statusCode).json({ error: errorObj });
  }

  if (!config.isProduction) {
    console.error(err);
  } else {
    console.error(
      JSON.stringify({ level: "error", message: err?.message || "Internal Server Error" })
    );
  }

  const responseError = { message: "Внутрішня помилка сервера" };
  if (!config.isProduction && err?.stack) {
    responseError.stack = err.stack;
  }

  return res.status(500).json({ error: responseError });
}