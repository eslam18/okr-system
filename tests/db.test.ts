import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("database initialization", () => {
  const originalDbPath = process.env.DB_PATH;
  let tempDir = "";
  let dbPath = "";

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "okr-db-test-"));
    dbPath = path.join(tempDir, "test.sqlite");
    process.env.DB_PATH = dbPath;
    vi.resetModules();
  });

  afterEach(() => {
    process.env.DB_PATH = originalDbPath;
    vi.resetModules();
    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("creates sqlite file and required tables", async () => {
    const { db } = await import("@/lib/db");

    const tables = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('objectives', 'key_results') ORDER BY name"
      )
      .all() as Array<{ name: string }>;

    expect(fs.existsSync(dbPath)).toBe(true);
    expect(tables.map((table) => table.name)).toEqual(["key_results", "objectives"]);

    db.close();
  });
});
