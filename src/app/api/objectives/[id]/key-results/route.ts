import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { addProgressToKeyResult, type KeyResultRecord } from "@/lib/okr";

type CreateKeyResultPayload = {
  title?: unknown;
  target_value?: unknown;
  current_value?: unknown;
  unit?: unknown;
};

const keyResultColumns =
  "id, objective_id, title, target_value, current_value, unit, created_at";

function parseId(value: string) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export async function POST(
  request: Request,
  context: { params: { id: string } }
) {
  const objectiveId = parseId(context.params.id);
  if (objectiveId === null) {
    return NextResponse.json({ error: "Invalid objective id" }, { status: 400 });
  }

  const objective = db.prepare("SELECT id FROM objectives WHERE id = ?").get(objectiveId);
  if (!objective) {
    return NextResponse.json({ error: "Objective not found" }, { status: 404 });
  }

  let payload: CreateKeyResultPayload;
  try {
    payload = (await request.json()) as CreateKeyResultPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof payload.title !== "string" || payload.title.trim().length === 0) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  if (!isFiniteNumber(payload.target_value) || payload.target_value <= 0) {
    return NextResponse.json({ error: "Target value must be a positive number" }, { status: 400 });
  }

  if (
    payload.current_value !== undefined &&
    (!isFiniteNumber(payload.current_value) || payload.current_value < 0)
  ) {
    return NextResponse.json(
      { error: "Current value must be a non-negative number" },
      { status: 400 }
    );
  }

  if (
    payload.unit !== undefined &&
    payload.unit !== null &&
    typeof payload.unit !== "string"
  ) {
    return NextResponse.json({ error: "Unit must be a string" }, { status: 400 });
  }

  const title = payload.title.trim();
  const targetValue = payload.target_value;
  const currentValue = payload.current_value ?? 0;
  const unit =
    typeof payload.unit === "string" && payload.unit.trim().length > 0 ? payload.unit.trim() : null;
  const createdAt = new Date().toISOString();

  const insert = db.prepare(
    `INSERT INTO key_results (objective_id, title, target_value, current_value, unit, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  const result = insert.run(objectiveId, title, targetValue, currentValue, unit, createdAt);

  const created = db
    .prepare(`SELECT ${keyResultColumns} FROM key_results WHERE id = ?`)
    .get(result.lastInsertRowid) as KeyResultRecord | undefined;

  if (!created) {
    return NextResponse.json({ error: "Key result not found after create" }, { status: 500 });
  }

  return NextResponse.json(addProgressToKeyResult(created), { status: 201 });
}
