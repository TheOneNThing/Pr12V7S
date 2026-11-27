import { AppError } from "../utils/AppError.js";

export function notFound(req, res, next) {
  const { method, originalUrl } = req;
  next(new AppError(404, `Маршрут ${method} ${originalUrl} не існує`));
}