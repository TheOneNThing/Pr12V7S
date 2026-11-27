import { randomUUID } from "node:crypto";

export function createMemoryRepository(initialItems = []) {
  const items = [...initialItems];

  return {
    async readAll() {
      return [...items];
    },

    async findById(id) {
      return items.find((item) => item.id === id) ?? null;
    },

    async create(data) {
      const item = {
        id: randomUUID(),
        ...data,
        createdAt: new Date().toISOString(),
      };
      items.push(item);
      return item;
    },

    async update(id, changes) {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) return null;
      items[index] = {
        ...items[index],
        ...changes,
        id,
        updatedAt: new Date().toISOString(),
      };
      return items[index];
    },

    async remove(id) {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) return false;
      items.splice(index, 1);
      return true;
    },
  };
}