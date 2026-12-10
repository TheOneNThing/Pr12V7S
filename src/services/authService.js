import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { DUMMY_HASH, hashPassword, verifyPassword } from "../utils/password.js";
import { signToken } from "../utils/token.js";

export const authService = {
  async register({ name, email, password }) {
    const exists = await User.findOne({ email });
    if (exists) {
      throw AppError.conflict("Користувач із таким email вже існує");
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: "user",
    });

    const token = signToken(user);
    return { user, token };
  },

  async login({ email, password }) {
    const user = await User.findOne({ email }).select("+passwordHash");
    const hash = user?.passwordHash || DUMMY_HASH;
    const ok = await verifyPassword(password, hash);

    if (!user || !ok) {
      throw AppError.unauthorized("Невірний email або пароль");
    }

    const token = signToken(user);
    return { user, token };
  },

  async me(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw AppError.notFound("Користувача не знайдено");
    }
    return user;
  },
};