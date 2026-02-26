import { OkrDashboard } from "@/components/OkrDashboard";

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[-300px] h-[580px] bg-[radial-gradient(circle_at_center,rgba(20,184,166,0.2),transparent_72%)]"
      />

      <section className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm backdrop-blur">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
            Step 3 Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            OKR System
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            Create objectives, add key results, and update progress inline to keep goals visible.
          </p>
        </header>

        <OkrDashboard />
      </section>
    </main>
  );
}
