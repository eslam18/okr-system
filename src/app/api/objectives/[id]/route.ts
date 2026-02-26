import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  buildObjectiveWithProgress,
  type KeyResultRecord,
  type ObjectiveRecord
} from "@/lib/okr";

const objectiveColumns = "id, title, description, timeframe, status, created_at";
const keyResultColumns =
  "id, objective_id, title, target_value, current_value, unit, created_at";

function parseId(value: string) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

export async function GET(
  _request: Request,
  context: { params: { id: string } }
) {
  const objectiveId = parseId(context.params.id);
  if (objectiveId === null) {
    return NextResponse.json({ error: "Invalid objective id" }, { status: 400 });
  }

  const objective = db
    .prepare(`SELECT ${objectiveColumns} FROM objectives WHERE id = ?`)
    .get(objectiveId) as ObjectiveRecord | undefined;

  if (!objective) {
    return NextResponse.json({ error: "Objective not found" }, { status: 404 });
  }

  const keyResults = db
    .prepare(
      `SELECT ${keyResultColumns}
       FROM key_results
       WHERE objective_id = ?
       ORDER BY id ASC`
    )
    .all(objectiveId) as KeyResultRecord[];

  return NextResponse.json(buildObjectiveWithProgress(objective, keyResults));
}
