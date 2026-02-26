import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  buildObjectiveWithProgress,
  type KeyResultRecord,
  type ObjectiveRecord
} from "@/lib/okr";

type CreateObjectivePayload = {
  title?: unknown;
  description?: unknown;
  timeframe?: unknown;
  status?: unknown;
};

const objectiveColumns = "id, title, description, timeframe, status, created_at";
const keyResultColumns =
  "id, objective_id, title, target_value, current_value, unit, created_at";

export async function GET() {
  const objectives = db
    .prepare(`SELECT ${objectiveColumns} FROM objectives ORDER BY id DESC`)
    .all() as ObjectiveRecord[];

  if (objectives.length === 0) {
    return NextResponse.json([]);
  }

  const objectiveIds = objectives.map((objective) => objective.id);
  const placeholders = objectiveIds.map(() => "?").join(", ");
  const keyResults = db
    .prepare(
      `SELECT ${keyResultColumns}
       FROM key_results
       WHERE objective_id IN (${placeholders})
       ORDER BY id ASC`
    )
    .all(...objectiveIds) as KeyResultRecord[];

  const keyResultsByObjective = new Map<number, KeyResultRecord[]>();
  for (const keyResult of keyResults) {
    const objectiveKeyResults = keyResultsByObjective.get(keyResult.objective_id) ?? [];
    objectiveKeyResults.push(keyResult);
    keyResultsByObjective.set(keyResult.objective_id, objectiveKeyResults);
  }

  const enrichedObjectives = objectives.map((objective) =>
    buildObjectiveWithProgress(objective, keyResultsByObjective.get(objective.id) ?? [])
  );

  return NextResponse.json(enrichedObjectives);
}

export async function POST(request: Request) {
  let payload: CreateObjectivePayload;

  try {
    payload = (await request.json()) as CreateObjectivePayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof payload.title !== "string" || payload.title.trim().length === 0) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  if (
    payload.status !== undefined &&
    payload.status !== "active" &&
    payload.status !== "archived"
  ) {
    return NextResponse.json(
      { error: "Status must be active or archived" },
      { status: 400 }
    );
  }

  const title = payload.title.trim();
  const description =
    typeof payload.description === "string" && payload.description.trim().length > 0
      ? payload.description.trim()
      : null;
  const timeframe =
    typeof payload.timeframe === "string" && payload.timeframe.trim().length > 0
      ? payload.timeframe.trim()
      : null;
  const status = payload.status === "archived" ? "archived" : "active";
  const createdAt = new Date().toISOString();

  const insert = db.prepare(
    `INSERT INTO objectives (title, description, timeframe, status, created_at)
     VALUES (?, ?, ?, ?, ?)`
  );
  const result = insert.run(title, description, timeframe, status, createdAt);

  const created = db
    .prepare(`SELECT ${objectiveColumns} FROM objectives WHERE id = ?`)
    .get(result.lastInsertRowid) as ObjectiveRecord | undefined;

  return NextResponse.json(created, { status: 201 });
}
