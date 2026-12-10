import { z } from "zod";
import { text } from "./common.js";

const passwordSchema = text("Пароль є обов'язковим")
  .min(8, "Пароль має містити щонайменше 8 символів")
  .refine((val) => Buffer.byteLength(val, "utf8") <= 72, "Пароль не може перевищувати 72 байти")
  .refine((val) => /[A-Za-zА-Яа-яІіЇїЄєҐґ]/.test(val), "Пароль має містити хоча б одну літеру")
  .refine((val) => /\d/.test(val), "Пароль має містити хоча б одну цифру");

export const registerBody = z.object(
  {
    name: text("Ім'я є обов'язковим").trim().min(2, "Ім'я має містити щонайменше 2 символи").max(100),
    email: text("Email є обов'язковим")
      .trim()
      .toLowerCase()
      .pipe(z.email({ message: "Некоректний формат email" })),
    password: passwordSchema,
  },
  { error: "Тіло запиту має бути JSON-об'єктом" }
);

export const loginBody = z.object(
  {
    email: text("Email є обов'язковим")
      .trim()
      .toLowerCase()
      .pipe(z.email({ message: "Некоректний формат email" })),
    password: text("Пароль є обов'язковим").min(1, "Пароль є обов'язковим"),
  },
  { error: "Тіло запиту має бути JSON-об'єктом" }
);