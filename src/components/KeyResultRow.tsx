"use client";

import { type FormEvent, useEffect, useState } from "react";
import { ProgressBar } from "@/components/ProgressBar";

type KeyResult = {
  id: number;
  title: string;
  target_value: number;
  current_value: number;
  unit: string | null;
  progress: number;
};

type KeyResultRowProps = {
  keyResult: KeyResult;
  onUpdateProgress: (keyResultId: number, currentValue: number) => Promise<void>;
};

function formatValue(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);
}

function displayUnit(unit: string | null) {
  return unit ? ` ${unit}` : "";
}

export function KeyResultRow({ keyResult, onUpdateProgress }: KeyResultRowProps) {
  const [currentValue, setCurrentValue] = useState(String(keyResult.current_value));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCurrentValue(String(keyResult.current_value));
  }, [keyResult.current_value]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedValue = Number(currentValue);

    if (!Number.isFinite(parsedValue) || parsedValue < 0) {
      setError("Current value must be a non-negative number.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await onUpdateProgress(keyResult.id, parsedValue);
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : "Failed to update key result progress.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <li className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">{keyResult.title}</h4>
          <p className="mt-1 text-xs text-slate-600">
            {formatValue(keyResult.current_value)}
            {displayUnit(keyResult.unit)} / {formatValue(keyResult.target_value)}
            {displayUnit(keyResult.unit)}
          </p>
        </div>
        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-600">
          KR
        </span>
      </div>

      <div className="mt-3">
        <ProgressBar progress={keyResult.progress} tone="key-result" />
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="flex-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Update current value
          <input
            type="number"
            min="0"
            step="any"
            value={currentValue}
            onChange={(event) => setCurrentValue(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
          />
        </label>
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
      </form>
      {error ? <p className="mt-2 text-xs text-rose-600">{error}</p> : null}
    </li>
  );
}
