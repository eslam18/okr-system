import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const globalForDb = globalThis as typeof globalThis & {
  __okrDb?: Database.Database;
};

const schemaPath = path.join(process.cwd(), "src", "lib", "schema.sql");

export function resolveDbPath() {
  return process.env.DB_PATH ?? path.join(process.cwd(), "okr.sqlite");
}

export function initDatabase(db: Database.Database) {
  const schema = fs.readFileSync(schemaPath, "utf8");
  db.exec(schema);
}

export function createDatabase(dbPath = resolveDbPath()) {
  const db = new Database(dbPath);
  db.pragma("foreign_keys = ON");
  initDatabase(db);
  return db;
}

export const db = globalForDb.__okrDb ?? createDatabase();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__okrDb = db;
}
