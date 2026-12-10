import jwt from "jsonwebtoken";
import { config } from "../config/index.js";

export function signToken(user) {
  const id = user.id ?? user._id?.toString();
  return jwt.sign({ sub: id, role: user.role }, config.jwtSecret, {
    algorithm: "HS256",
    expiresIn: config.jwtExpiresIn,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret, {
    algorithms: ["HS256"],
  });
}