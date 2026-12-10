import { z } from "zod";
import { REGISTRATION_STATUSES } from "../constants/registration.js";
import { text, objectId, pagination, sortParam, partialBody } from "./common.js";

const statusSchema = z.enum(REGISTRATION_STATUSES, {
  error: `Допустимі статуси: ${REGISTRATION_STATUSES.join(", ")}`,
});

const registrationFields = {
  eventId: objectId,
  userId: objectId.optional(),
  participantName: text("Ім'я учасника є обов'язковим")
    .trim()
    .min(2, "Ім'я має містити щонайменше 2 символи")
    .max(120, "Ім'я не довше за 120 символів"),
  participantEmail: text("Email учасника є обов'язковим")
    .trim()
    .toLowerCase()
    .pipe(z.email({ message: "Некоректний формат email" })),
  ticketsCount: z.coerce
    .number({ error: "Очікується число" })
    .int("Кількість квитків має бути цілим числом")
    .min(1, "Кількість квитків має бути не менше 1")
    .max(10, "Кількість квитків не може перевищувати 10"),
  status: statusSchema.optional(),
  ticketCode: text().trim().min(2).max(40).nullable().optional(),
};

const bodyError = { error: "Тіло запиту має бути JSON-об'єктом" };

export const registrationBody = z.object(registrationFields, bodyError);
export const registrationPatchBody = partialBody(z.object(registrationFields, bodyError));
export const registrationListQuery = z.object({
  ...pagination,
  sort: sortParam(["createdAt", "participantName", "status", "ticketsCount"], "-createdAt"),
  status: statusSchema.optional(),
  eventId: objectId.optional(),
  search: text().trim().min(1, "Пошуковий рядок порожній").max(100).optional(),
});