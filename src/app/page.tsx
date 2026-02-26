import { db } from "@/lib/db";

type ObjectiveSummary = {
  id: number;
  title: string;
  description: string | null;
  timeframe: string | null;
  status: "active" | "archived";
};

export const dynamic = "force-dynamic";

export default function HomePage() {
  const objectives = db
    .prepare(
      "SELECT id, title, description, timeframe, status FROM objectives ORDER BY id DESC"
    )
    .all() as ObjectiveSummary[];

  return (
    <main className="mx-auto min-h-screen max-w-4xl p-6 sm:p-10">
      <h1 className="mb-2 text-3xl font-bold tracking-tight">OKR System</h1>
      <p className="mb-8 text-sm text-slate-600">
        Step 1 foundation: Objectives list backed by SQLite.
      </p>

      {objectives.length === 0 ? (
        <section className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-slate-800">No objectives yet</h2>
          <p className="mt-2 text-sm text-slate-600">
            Create one via <code className="rounded bg-slate-100 px-1 py-0.5">POST /api/objectives</code>.
          </p>
        </section>
      ) : (
        <ul className="space-y-3">
          {objectives.map((objective) => (
            <li key={objective.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">{objective.title}</h2>
                <span className="rounded bg-slate-100 px-2 py-1 text-xs uppercase tracking-wide text-slate-700">
                  {objective.status}
                </span>
              </div>
              {objective.description ? (
                <p className="mt-2 text-sm text-slate-700">{objective.description}</p>
              ) : null}
              {objective.timeframe ? (
                <p className="mt-2 text-xs text-slate-500">Timeframe: {objective.timeframe}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
