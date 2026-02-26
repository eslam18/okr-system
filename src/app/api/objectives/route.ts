import { NextResponse } from "next/server";
import { db } from "@/lib/db";

type Objective = {
  id: number;
  title: string;
  description: string | null;
  timeframe: string | null;
  status: "active" | "archived";
  created_at: string;
};

type CreateObjectivePayload = {
  title?: unknown;
  description?: unknown;
  timeframe?: unknown;
  status?: unknown;
};

const objectiveColumns = "id, title, description, timeframe, status, created_at";

export async function GET() {
  const objectives = db
    .prepare(`SELECT ${objectiveColumns} FROM objectives ORDER BY id DESC`)
    .all() as Objective[];

  return NextResponse.json(objectives);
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
    .get(result.lastInsertRowid) as Objective | undefined;

  return NextResponse.json(created, { status: 201 });
}
