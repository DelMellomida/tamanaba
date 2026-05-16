export function LoadingState() {
  return (
    <section
      className="flex flex-col items-center justify-center gap-6 py-20"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="relative h-16 w-16">
        <span className="absolute inset-0 animate-check rounded-full border-4 border-teal-900/20" />
        <span className="absolute inset-2 animate-spin rounded-full border-4 border-teal-900 border-t-transparent" />
      </div>
      <div className="text-center">
        <p className="text-lg font-semibold text-slate-800">
          Sinusuri ang listing...
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Checking price fairness for your area
        </p>
      </div>
    </section>
  );
}
