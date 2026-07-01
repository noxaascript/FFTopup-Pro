import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function readDb<T>(filename: string): T[] {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T[];
}

export function writeDb<T>(filename: string, data: T[]): void {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export function readSingle<T>(filename: string, defaultValue: T): T {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    return defaultValue;
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T;
}

export function writeSingle<T>(filename: string, data: T): void {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export function findById<T extends { id: string }>(filename: string, id: string): T | undefined {
  const records = readDb<T>(filename);
  return records.find((r) => r.id === id);
}

export function insertRecord<T extends { id: string }>(filename: string, record: T): T {
  const records = readDb<T>(filename);
  records.push(record);
  writeDb(filename, records);
  return record;
}

export function updateRecord<T extends { id: string }>(
  filename: string,
  id: string,
  updates: Partial<T>
): T | null {
  const records = readDb<T>(filename);
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  records[idx] = { ...records[idx], ...updates } as T;
  writeDb(filename, records);
  return records[idx];
}

export function deleteRecord<T extends { id: string }>(filename: string, id: string): boolean {
  const records = readDb<T>(filename);
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return false;
  records.splice(idx, 1);
  writeDb(filename, records);
  return true;
}

export function paginate<T>(
  records: T[],
  page: number,
  limit: number
): { data: T[]; total: number; page: number; limit: number } {
  const total = records.length;
  const start = (page - 1) * limit;
  const data = records.slice(start, start + limit);
  return { data, total, page, limit };
}
