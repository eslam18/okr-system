import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { addProgressToKeyResult, type KeyResultRecord } from "@/lib/okr";

type UpdateKeyResultPayload = {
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

export async function PATCH(
  request: Request,
  context: { params: { id: string } }
) {
  const keyResultId = parseId(context.params.id);
  if (keyResultId === null) {
    return NextResponse.json({ error: "Invalid key result id" }, { status: 400 });
  }

  const existing = db
    .prepare(`SELECT ${keyResultColumns} FROM key_results WHERE id = ?`)
    .get(keyResultId) as KeyResultRecord | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Key result not found" }, { status: 404 });
  }

  let payload: UpdateKeyResultPayload;
  try {
    payload = (await request.json()) as UpdateKeyResultPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const updates: string[] = [];
  const values: Array<string | number | null> = [];

  if (payload.title !== undefined) {
    if (typeof payload.title !== "string" || payload.title.trim().length === 0) {
      return NextResponse.json({ error: "Title must be a non-empty string" }, { status: 400 });
    }
    updates.push("title = ?");
    values.push(payload.title.trim());
  }

  if (payload.target_value !== undefined) {
    if (!isFiniteNumber(payload.target_value) || payload.target_value <= 0) {
      return NextResponse.json({ error: "Target value must be a positive number" }, { status: 400 });
    }
    updates.push("target_value = ?");
    values.push(payload.target_value);
  }

  if (payload.current_value !== undefined) {
    if (!isFiniteNumber(payload.current_value) || payload.current_value < 0) {
      return NextResponse.json(
        { error: "Current value must be a non-negative number" },
        { status: 400 }
      );
    }
    updates.push("current_value = ?");
    values.push(payload.current_value);
  }

  if (payload.unit !== undefined) {
    if (payload.unit !== null && typeof payload.unit !== "string") {
      return NextResponse.json({ error: "Unit must be a string or null" }, { status: 400 });
    }

    const unit =
      typeof payload.unit === "string" && payload.unit.trim().length > 0 ? payload.unit.trim() : null;
    updates.push("unit = ?");
    values.push(unit);
  }

  if (updates.length === 0) {
    return NextResponse.json(
      { error: "At least one field is required (title, target_value, current_value, unit)" },
      { status: 400 }
    );
  }

  const updateSql = `UPDATE key_results SET ${updates.join(", ")} WHERE id = ?`;
  db.prepare(updateSql).run(...values, keyResultId);

  const updated = db
    .prepare(`SELECT ${keyResultColumns} FROM key_results WHERE id = ?`)
    .get(keyResultId) as KeyResultRecord | undefined;

  if (!updated) {
    return NextResponse.json({ error: "Key result not found after update" }, { status: 500 });
  }

  return NextResponse.json(addProgressToKeyResult(updated));
}
