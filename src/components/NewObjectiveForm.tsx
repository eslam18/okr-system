"use client";

import { type FormEvent, useState } from "react";

type NewObjectiveFormProps = {
  onCreateObjective: (payload: {
    title: string;
    description?: string;
    timeframe?: string;
  }) => Promise<void>;
};

export function NewObjectiveForm({ onCreateObjective }: NewObjectiveFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeframe, setTimeframe] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setError("Objective title is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onCreateObjective({
        title: title.trim(),
        description: description.trim() || undefined,
        timeframe: timeframe.trim() || undefined
      });
      setTitle("");
      setDescription("");
      setTimeframe("");
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : "Failed to create objective.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-emerald-50 p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Create Objective</h2>
      <p className="mt-1 text-sm text-slate-600">
        Define what success looks like, then add measurable key results below.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-600 sm:col-span-2">
          Objective title
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Improve customer onboarding"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
          />
        </label>
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          Timeframe (optional)
          <input
            type="text"
            value={timeframe}
            onChange={(event) => setTimeframe(event.target.value)}
            placeholder="Q2 2026"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
          />
        </label>
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-600 sm:col-span-2">
          Description (optional)
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            placeholder="What impact are we aiming for?"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
          />
        </label>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Creating..." : "Create objective"}
          </button>
          {error ? <p className="mt-2 text-xs text-rose-600">{error}</p> : null}
        </div>
      </form>
    </section>
  );
}
