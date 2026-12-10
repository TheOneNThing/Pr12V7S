import { z } from "zod";
import { EVENT_STATUSES } from "../constants/event.js";
import { text, objectId, pagination, sortParam, partialBody } from "./common.js";

const statusSchema = z.enum(EVENT_STATUSES, {
  error: `Допустимі статуси: ${EVENT_STATUSES.join(", ")}`,
});

const eventFields = {
  title: text("Назва події є обов'язковою")
    .trim()
    .min(3, "Назва має містити щонайменше 3 символи")
    .max(120, "Назва не довша за 120 символів"),
  capacity: z.coerce
    .number({ error: "Очікується число" })
    .int("Місткість має бути цілим числом")
    .min(1, "Місткість має бути не менше 1"),
  isOnline: z.boolean({ error: "Очікується true/false" }).optional(),
  status: statusSchema.optional(),
  tags: z
    .array(text().trim().min(1).max(30), { error: "Очікується масив рядків" })
    .max(10, "Не більше 10 тегів")
    .optional(),
  eventDate: z.iso.datetime({ offset: true, error: "Очікується дата ISO 8601" }),
};

const bodyError = { error: "Тіло запиту має бути JSON-об'єктом" };

export const eventBody = z.object(eventFields, bodyError);
export const eventPatchBody = partialBody(z.object(eventFields, bodyError));
export const eventListQuery = z.object({
  ...pagination,
  sort: sortParam(["createdAt", "title", "eventDate", "status", "capacity"], "-createdAt"),
  status: statusSchema.optional(),
  owner: objectId.optional(),
  search: text().trim().min(1, "Пошуковий рядок порожній").max(100).optional(),
});