import mongoose from "mongoose";
import { config } from "./config/index.js";
import { connectDB } from "./config/db.js";
import { User } from "./models/User.js";
import { Event } from "./models/Event.js";
import { Registration } from "./models/Registration.js";
import { hashPassword } from "./utils/password.js";

const hasForce = process.argv.includes("--force");
const seedPassword =
  process.env.SEED_PASSWORD || (config.isProduction ? "" : "Password123");

if (config.isProduction && (!hasForce || !seedPassword)) {
  console.error("Для запуску seed у production вкажіть SEED_PASSWORD та прапорець --force");
  process.exit(1);
}

async function seed() {
  try {
    await connectDB();

    await Registration.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});

    const passwordHash = await hashPassword(seedPassword);

    const [adminUser, attendeeUser] = await User.insertMany([
      {
        name: "Олена Коваль",
        email: "olena@example.com",
        passwordHash,
        role: "admin",
      },
      {
        name: "Іван Шевчук",
        email: "ivan@example.com",
        passwordHash,
        role: "user",
      },
    ]);

    const [ev1, ev2, ev3] = await Event.insertMany([
      {
        title: "Backend & Node.js Meetup",
        capacity: 120,
        isOnline: false,
        status: "planned",
        tags: ["nodejs", "backend", "api"],
        eventDate: new Date("2026-12-15T18:00:00.000Z"),
        ownerId: adminUser._id,
      },
      {
        title: "MongoDB Indexing Workshop",
        capacity: 60,
        isOnline: true,
        status: "ongoing",
        tags: ["mongodb", "indexes", "performance"],
        eventDate: new Date("2026-12-20T16:00:00.000Z"),
        ownerId: adminUser._id,
      },
      {
        title: "System Design Architecture Day",
        capacity: 80,
        isOnline: false,
        status: "completed",
        tags: ["architecture", "scalability"],
        eventDate: new Date("2026-10-12T17:00:00.000Z"),
        ownerId: attendeeUser._id,
      },
    ]);

    await Registration.insertMany([
      {
        eventId: ev1._id,
        userId: attendeeUser._id,
        participantName: "Іван Шевчук",
        participantEmail: "ivan@example.com",
        ticketsCount: 2,
        status: "confirmed",
        ticketCode: "REG-1001",
      },
      {
        eventId: ev2._id,
        userId: attendeeUser._id,
        participantName: "Іван Шевчук",
        participantEmail: "ivan@example.com",
        ticketsCount: 1,
        status: "pending",
        ticketCode: "REG-2001",
      },
      {
        eventId: ev3._id,
        userId: adminUser._id,
        participantName: "Олена Коваль",
        participantEmail: "olena@example.com",
        ticketsCount: 1,
        status: "confirmed",
        ticketCode: "REG-3001",
      },
    ]);

    console.log("Засів завершено успішно.");
  } catch (err) {
    console.error("Помилка seed:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();