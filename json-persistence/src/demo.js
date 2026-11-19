import { createRepository } from "./storage/repository.js";

const events = createRepository("events.json");
const registrations = createRepository("registrations.json");

// 1. Створення нової події та реєстрації на неї
const newEvent = await events.create({
  title: "Мітап із кібербезпеки",
  capacity: 80,
  isOnline: true,
  tags: ["security", "meetup"],
  eventDate: "2026-12-25T18:00:00.000Z",
});
console.log("Створено подію:", newEvent);

const newRegistration = await registrations.create({
  eventId: newEvent.id,
  participantName: "Тарас Мельник",
  participantEmail: "taras.melnyk@example.com",
  ticketsCount: 1,
  isConfirmed: false,
  tags: ["guest"],
});
console.log("Створено реєстрацію:", newRegistration);

// 2. Пошук за ID
console.log("Пошук реєстрації за id:", await registrations.findById(newRegistration.id));

// 3. Оновлення запису (підтвердження участі)
const updatedReg = await registrations.update(newRegistration.id, {
  isConfirmed: true,
  tags: ["guest", "verified"],
});
console.log("Після оновлення:", updatedReg);

// 4. Вибірка всіх реєстрацій для конкретної події (зв'язок 1:N)
const allRegistrations = await registrations.readAll();
const eventRegistrations = allRegistrations.filter((r) => r.eventId === newEvent.id);
console.log(`Кількість реєстрацій на подію "${newEvent.title}":`, eventRegistrations.length);

// 5. Видалення запису та перевірка повторного видалення
console.log("Видалено реєстрацію:", await registrations.remove(newRegistration.id));
console.log("Повторне видалення:", await registrations.remove(newRegistration.id)); // false
