import { createRepository } from "../src/storage/repository.js";
import { writeJson } from "../src/storage/jsonStore.js";

await writeJson("race-test.json", []); // очищення перед тестом
const raceRegistrations = createRepository("race-test.json");

const results = await Promise.allSettled(
  Array.from({ length: 20 }, (_, i) =>
    raceRegistrations.create({
      eventId: "e1a2b3c4-1111-4000-8000-000000000001",
      participantName: `Учасник ${i + 1}`,
      participantEmail: `user${i + 1}@example.com`,
      ticketsCount: 1,
      isConfirmed: true,
      tags: ["batch-test"],
    })
  )
);

const failed = results.filter((r) => r.status === "rejected").length;
const saved = (await raceRegistrations.readAll()).length;
console.log(`Очікувалось 20, збережено ${saved}, помилок ${failed}`);
