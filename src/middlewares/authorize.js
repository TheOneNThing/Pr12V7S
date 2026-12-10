import { AppError } from "../utils/AppError.js";

export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(AppError.forbidden("Недостатньо прав для цієї дії"));
    }
    return next();
  };
}