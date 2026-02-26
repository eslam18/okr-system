"use client";

import { type FormEvent, useState } from "react";
import { KeyResultRow } from "@/components/KeyResultRow";
import { ProgressBar } from "@/components/ProgressBar";

type KeyResult = {
  id: number;
  title: string;
  target_value: number;
  current_value: number;
  unit: string | null;
  progress: number;
};

type Objective = {
  id: number;
  title: string;
  description: string | null;
  timeframe: string | null;
  status: "active" | "archived";
  key_results: KeyResult[];
  progress: number;
};

type ObjectiveCardProps = {
  objective: Objective;
  onCreateKeyResult: (
    objectiveId: number,
    payload: {
      title: string;
      target_value: number;
      current_value?: number;
      unit?: string;
    }
  ) => Promise<void>;
  onUpdateKeyResultProgress: (keyResultId: number, currentValue: number) => Promise<void>;
};

export function ObjectiveCard({
  objective,
  onCreateKeyResult,
  onUpdateKeyResultProgress
}: ObjectiveCardProps) {
  const [title, setTitle] = useState("");
  const [targetValue, setTargetValue] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [unit, setUnit] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateKeyResult(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedTarget = Number(targetValue);
    const parsedCurrent = currentValue.length > 0 ? Number(currentValue) : undefined;

    if (!title.trim()) {
      setError("Key result title is required.");
      return;
    }

    if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      setError("Target value must be a positive number.");
      return;
    }

    if (parsedCurrent !== undefined && (!Number.isFinite(parsedCurrent) || parsedCurrent < 0)) {
      setError("Current value must be a non-negative number.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onCreateKeyResult(objective.id, {
        title: title.trim(),
        target_value: parsedTarget,
        current_value: parsedCurrent,
        unit: unit.trim() || undefined
      });
      setTitle("");
      setTargetValue("");
      setCurrentValue("");
      setUnit("");
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : "Failed to create key result.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{objective.title}</h3>
          {objective.description ? (
            <p className="mt-2 text-sm text-slate-700">{objective.description}</p>
          ) : null}
          {objective.timeframe ? (
            <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              {objective.timeframe}
            </p>
          ) : null}
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
          {objective.status}
        </span>
      </div>

      <div className="mt-4">
        <ProgressBar progress={objective.progress} tone="objective" />
      </div>

      <div className="mt-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Key Results</p>
        {objective.key_results.length === 0 ? (
          <div className="mt-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
            No key results yet. Add your first measurable outcome below.
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {objective.key_results.map((keyResult) => (
              <KeyResultRow
                key={keyResult.id}
                keyResult={keyResult}
                onUpdateProgress={onUpdateKeyResultProgress}
              />
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={handleCreateKeyResult} className="mt-5 rounded-xl bg-slate-100/80 p-4">
        <p className="text-sm font-semibold text-slate-800">Add Key Result</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 sm:col-span-2">
            Title
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Increase trial-to-paid conversion"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
            />
          </label>
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Target value
            <input
              type="number"
              min="0"
              step="any"
              value={targetValue}
              onChange={(event) => setTargetValue(event.target.value)}
              placeholder="100"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
            />
          </label>
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Current value
            <input
              type="number"
              min="0"
              step="any"
              value={currentValue}
              onChange={(event) => setCurrentValue(event.target.value)}
              placeholder="0"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
            />
          </label>
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 sm:col-span-2">
            Unit (optional)
            <input
              type="text"
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
              placeholder="%, users, leads"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-4 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Adding..." : "Add key result"}
        </button>
        {error ? <p className="mt-2 text-xs text-rose-600">{error}</p> : null}
      </form>
    </article>
  );
}
