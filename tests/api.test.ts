import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const globalForDb = globalThis as typeof globalThis & {
  __okrDb?: { close: () => void };
};

describe("objectives and key results API", () => {
  const originalDbPath = process.env.DB_PATH;
  let tempDir = "";
  let dbPath = "";

  beforeEach(() => {
    if (globalForDb.__okrDb) {
      globalForDb.__okrDb.close();
      delete globalForDb.__okrDb;
    }

    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "okr-api-test-"));
    dbPath = path.join(tempDir, "test.sqlite");
    process.env.DB_PATH = dbPath;
    vi.resetModules();
  });

  afterEach(() => {
    if (globalForDb.__okrDb) {
      globalForDb.__okrDb.close();
      delete globalForDb.__okrDb;
    }

    process.env.DB_PATH = originalDbPath;
    vi.resetModules();

    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("supports objective and key result lifecycle with progress updates", async () => {
    const objectivesRoute = await import("@/app/api/objectives/route");
    const objectiveRoute = await import("@/app/api/objectives/[id]/route");
    const objectiveKeyResultsRoute = await import("@/app/api/objectives/[id]/key-results/route");
    const keyResultRoute = await import("@/app/api/key-results/[id]/route");

    const createObjectiveResponse = await objectivesRoute.POST(
      new Request("http://localhost/api/objectives", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: "Grow adoption",
          description: "Increase usage among active accounts",
          timeframe: "Q1 2026"
        })
      })
    );

    expect(createObjectiveResponse.status).toBe(201);
    const createdObjective = (await createObjectiveResponse.json()) as { id: number };

    const createKeyResultResponse = await objectiveKeyResultsRoute.POST(
      new Request(`http://localhost/api/objectives/${createdObjective.id}/key-results`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: "Increase MAU",
          target_value: 100,
          unit: "users"
        })
      }),
      { params: { id: String(createdObjective.id) } }
    );

    expect(createKeyResultResponse.status).toBe(201);
    const createdKeyResult = (await createKeyResultResponse.json()) as {
      id: number;
      current_value: number;
      progress: number;
    };
    expect(createdKeyResult.current_value).toBe(0);
    expect(createdKeyResult.progress).toBe(0);

    const listBeforeUpdateResponse = await objectivesRoute.GET();
    expect(listBeforeUpdateResponse.status).toBe(200);
    const listBeforeUpdate = (await listBeforeUpdateResponse.json()) as Array<{
      id: number;
      progress: number;
      key_results: Array<{ id: number; progress: number }>;
    }>;
    expect(listBeforeUpdate).toHaveLength(1);
    expect(listBeforeUpdate[0].id).toBe(createdObjective.id);
    expect(listBeforeUpdate[0].progress).toBe(0);
    expect(listBeforeUpdate[0].key_results).toHaveLength(1);
    expect(listBeforeUpdate[0].key_results[0].id).toBe(createdKeyResult.id);
    expect(listBeforeUpdate[0].key_results[0].progress).toBe(0);

    const updateKeyResultResponse = await keyResultRoute.PATCH(
      new Request(`http://localhost/api/key-results/${createdKeyResult.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ current_value: 50 })
      }),
      { params: { id: String(createdKeyResult.id) } }
    );

    expect(updateKeyResultResponse.status).toBe(200);
    const updatedKeyResult = (await updateKeyResultResponse.json()) as {
      current_value: number;
      progress: number;
    };
    expect(updatedKeyResult.current_value).toBe(50);
    expect(updatedKeyResult.progress).toBeCloseTo(0.5);

    const getObjectiveResponse = await objectiveRoute.GET(
      new Request(`http://localhost/api/objectives/${createdObjective.id}`),
      { params: { id: String(createdObjective.id) } }
    );
    expect(getObjectiveResponse.status).toBe(200);

    const objective = (await getObjectiveResponse.json()) as {
      progress: number;
      key_results: Array<{ current_value: number; progress: number }>;
    };
    expect(objective.progress).toBeCloseTo(0.5);
    expect(objective.key_results).toHaveLength(1);
    expect(objective.key_results[0].current_value).toBe(50);
    expect(objective.key_results[0].progress).toBeCloseTo(0.5);

    const listAfterUpdateResponse = await objectivesRoute.GET();
    const listAfterUpdate = (await listAfterUpdateResponse.json()) as Array<{ progress: number }>;
    expect(listAfterUpdate).toHaveLength(1);
    expect(listAfterUpdate[0].progress).toBeCloseTo(0.5);
  });
});
