import { z } from "zod";

export const text = (requiredMsg = "Поле є обов'язковим") =>
  z.string({
    error: (issue) =>
      issue.input === undefined ? requiredMsg : "Очікується рядок",
  });

export const objectId = z
  .string({ error: "Очікується рядок ідентифікатора" })
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Некоректний формат ідентифікатора");

export const idParams = z.object({
  id: objectId,
});

export const pagination = {
  page: z.coerce.number().int().min(1, "Номер сторінки має бути не менше 1").default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, "Розмір сторінки має бути не менше 1")
    .max(50, "Розмір сторінки не може перевищувати 50")
    .default(10),
};

export const sortParam = (allowedFields, fallback) =>
  text()
    .trim()
    .transform((val) => (val === "" ? fallback : val))
    .refine((val) => {
      const field = val.startsWith("-") ? val.slice(1) : val;
      return allowedFields.includes(field);
    }, `Дозволені поля сортування: ${allowedFields.join(", ")}`)
    .default(fallback);

export const partialBody = (objectSchema) =>
  objectSchema.partial().refine(
    (obj) => Object.keys(obj).length > 0,
    { message: "Передайте хоча б одне поле для оновлення" }
  );