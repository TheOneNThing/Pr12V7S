import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { Event } from "./models/Event.js";
import { Registration } from "./models/Registration.js";

const eventsSeed = [
  {
    title: "Backend & Node.js Meetup",
    capacity: 120,
    isOnline: false,
    status: "planned",
    tags: ["nodejs", "backend", "api"],
    eventDate: new Date("2026-12-15T18:00:00.000Z"),
  },
  {
    title: "MongoDB Indexing Workshop",
    capacity: 60,
    isOnline: true,
    status: "ongoing",
    tags: ["mongodb", "indexes", "performance"],
    eventDate: new Date("2026-12-20T16:00:00.000Z"),
  },
  {
    title: "System Design Architecture Day",
    capacity: 80,
    isOnline: false,
    status: "completed",
    tags: ["architecture", "scalability"],
    eventDate: new Date("2026-10-12T17:00:00.000Z"),
  },
];

async function seed() {
  try {
    await connectDB();

    await Registration.deleteMany({});
    await Event.deleteMany({});

    const createdEvents = await Event.insertMany(eventsSeed);
    const [firstEvent, secondEvent, thirdEvent] = createdEvents;

    const registrationsSeed = [
      {
        eventId: firstEvent._id,
        participantName: "Олександр Коваленко",
        participantEmail: "oleksandr.kovalenko@example.com",
        status: "confirmed",
        ticketCode: "REG-1001",
      },
      {
        eventId: firstEvent._id,
        participantName: "Ірина Мельник",
        participantEmail: "iryna.melnyk@example.com",
        status: "confirmed",
        ticketCode: "REG-1002",
      },
      {
        eventId: firstEvent._id,
        participantName: "Дмитро Шевченко",
        participantEmail: "dmytro.shevchenko@example.com",
        status: "pending",
        ticketCode: "REG-1003",
      },
      {
        eventId: secondEvent._id,
        participantName: "Марія Бондаренко",
        participantEmail: "mariia.bondarenko@example.com",
        status: "confirmed",
        ticketCode: "REG-2001",
      },
      {
        eventId: secondEvent._id,
        participantName: "Артем Ткаченко",
        participantEmail: "artem.tkachenko@example.com",
        status: "confirmed",
        ticketCode: "REG-2002",
      },
      {
        eventId: secondEvent._id,
        participantName: "Софія Кравченко",
        participantEmail: "sofiia.kravchenko@example.com",
        status: "cancelled",
        ticketCode: "REG-2003",
      },
      {
        eventId: thirdEvent._id,
        participantName: "Максим Поліщук",
        participantEmail: "maksym.polishchuk@example.com",
        status: "pending",
        ticketCode: "REG-3001",
      },
      {
        eventId: thirdEvent._id,
        participantName: "Катерина Савченко",
        participantEmail: "kateryna.savchenko@example.com",
        status: "confirmed",
        ticketCode: "REG-3002",
      },
    ];

    const createdRegistrations = await Registration.insertMany(registrationsSeed);

    console.log(
      `Засів завершено: додано ${createdEvents.length} подій і ${createdRegistrations.length} реєстрацій.`
    );
  } catch (err) {
    console.error("Помилка під час виконання seed:", err);
    if (err?.errors) {
      console.error("Деталі валідації:", err.errors);
    }
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();