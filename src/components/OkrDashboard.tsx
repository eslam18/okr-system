"use client";

import { useCallback, useEffect, useState } from "react";
import { NewObjectiveForm } from "@/components/NewObjectiveForm";
import { ObjectiveCard } from "@/components/ObjectiveCard";

type KeyResult = {
  id: number;
  objective_id: number;
  title: string;
  target_value: number;
  current_value: number;
  unit: string | null;
  created_at: string;
  progress: number;
};

type Objective = {
  id: number;
  title: string;
  description: string | null;
  timeframe: string | null;
  status: "active" | "archived";
  created_at: string;
  key_results: KeyResult[];
  progress: number;
};

type ApiError = {
  error?: string;
};

async function parseApiError(response: Response) {
  try {
    const payload = (await response.json()) as ApiError;
    if (typeof payload.error === "string" && payload.error.length > 0) {
      return payload.error;
    }
  } catch {
    return `Request failed with status ${response.status}`;
  }

  return `Request failed with status ${response.status}`;
}

export function OkrDashboard() {
  const [objectives, setObjectives] = useState<Objective[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadObjectives = useCallback(async (isInitialRequest = false) => {
    if (isInitialRequest) {
      setIsInitialLoading(true);
    } else {
      setIsRefreshing(true);
    }

    try {
      const response = await fetch("/api/objectives", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(await parseApiError(response));
      }

      const data = (await response.json()) as Objective[];
      setObjectives(data);
      setError(null);
    } catch (loadError) {
      const message =
        loadError instanceof Error ? loadError.message : "Failed to load objectives.";
      setError(message);
    } finally {
      if (isInitialRequest) {
        setIsInitialLoading(false);
      } else {
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadObjectives(true);
  }, [loadObjectives]);

  const createObjective = useCallback(
    async (payload: { title: string; description?: string; timeframe?: string }) => {
      const response = await fetch("/api/objectives", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(await parseApiError(response));
      }

      await loadObjectives();
    },
    [loadObjectives]
  );

  const createKeyResult = useCallback(
    async (
      objectiveId: number,
      payload: {
        title: string;
        target_value: number;
        current_value?: number;
        unit?: string;
      }
    ) => {
      const response = await fetch(`/api/objectives/${objectiveId}/key-results`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(await parseApiError(response));
      }

      await loadObjectives();
    },
    [loadObjectives]
  );

  const updateKeyResultProgress = useCallback(
    async (keyResultId: number, currentValue: number) => {
      const response = await fetch(`/api/key-results/${keyResultId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ current_value: currentValue })
      });

      if (!response.ok) {
        throw new Error(await parseApiError(response));
      }

      await loadObjectives();
    },
    [loadObjectives]
  );

  if (isInitialLoading) {
    return (
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm text-slate-600">Loading OKRs...</p>
      </section>
    );
  }

  return (
    <div className="mt-6 space-y-6">
      <NewObjectiveForm onCreateObjective={createObjective} />

      {error ? (
        <section className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </section>
      ) : null}

      <section className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">Objectives</h2>
        {isRefreshing ? (
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Refreshing...
          </span>
        ) : null}
      </section>

      {objectives.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800">No objectives yet</h3>
          <p className="mt-2 text-sm text-slate-600">
            Create your first objective above to start tracking progress.
          </p>
        </section>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {objectives.map((objective, index) => (
            <div
              key={objective.id}
              className="animate-rise"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <ObjectiveCard
                objective={objective}
                onCreateKeyResult={createKeyResult}
                onUpdateKeyResultProgress={updateKeyResultProgress}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
