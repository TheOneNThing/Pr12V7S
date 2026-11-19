import { randomUUID } from "node:crypto";
import { readJson, writeJson, withLock } from "./jsonStore.js";

export function createRepository(fileName) {
  return {
    readAll() {
      return readJson(fileName);
    },

    async findById(id) {
      const items = await readJson(fileName);
      return items.find((item) => item.id === id) ?? null;
    },

    async create(data) {
      return withLock(fileName, async () => {
        const items = await readJson(fileName);
        const item = {
          id: randomUUID(),
          ...data,
          createdAt: new Date().toISOString(),
        };
        items.push(item);
        await writeJson(fileName, items);
        return item;
      });
    },

    async update(id, changes) {
      return withLock(fileName, async () => {
        const items = await readJson(fileName);
        const index = items.findIndex((item) => item.id === id);
        if (index === -1) return null;

        items[index] = {
          ...items[index],
          ...changes,
          id,
          updatedAt: new Date().toISOString(),
        };
        await writeJson(fileName, items);
        return items[index];
      });
    },

    async remove(id) {
      return withLock(fileName, async () => {
        const items = await readJson(fileName);
        const index = items.findIndex((item) => item.id === id);
        if (index === -1) return false;

        items.splice(index, 1);
        await writeJson(fileName, items);
        return true;
      });
    },
  };
}
