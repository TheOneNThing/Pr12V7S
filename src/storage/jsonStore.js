import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const DATA_DIR = path.join(import.meta.dirname, "..", "..", "data");

export async function readJson(fileName) {
  const filePath = path.join(DATA_DIR, fileName);
  try {
    const text = await readFile(filePath, "utf-8");
    return JSON.parse(text);
  } catch (err) {
    if (err.code === "ENOENT") return []; // файлу ще немає — повертаємо порожню колекцію
    throw err; // інші помилки (наприклад, SyntaxError) не приховуємо
  }
}

export async function writeJson(fileName, data) {
  await mkdir(DATA_DIR, { recursive: true });
  const filePath = path.join(DATA_DIR, fileName);
  const tmpPath = `${filePath}.${randomUUID()}.tmp`;
  await writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  await rename(tmpPath, filePath);
}

const queues = new Map();

export function withLock(fileName, task) {
  const previous = queues.get(fileName) ?? Promise.resolve();
  const current = previous.then(task);
  queues.set(fileName, current.catch(() => {}));
  return current;
}
