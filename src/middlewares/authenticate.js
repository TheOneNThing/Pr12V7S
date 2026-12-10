import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { verifyToken } from "../utils/token.js";

export async function authenticate(req, _res, next) {
  const authHeader = req.get("Authorization");
  if (!authHeader) {
    return next(AppError.unauthorized("Потрібен заголовок Authorization: Bearer <токен>"));
  }

  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    return next(AppError.unauthorized("Потрібен заголовок Authorization: Bearer <токен>"));
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    if (err?.name === "TokenExpiredError") {
      return next(AppError.unauthorized("Термін дії токена минув"));
    }
    return next(AppError.unauthorized("Недійсний токен"));
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return next(AppError.unauthorized("Користувача більше не існує"));
  }

  req.user = { id: user.id, role: user.role };
  return next();
}