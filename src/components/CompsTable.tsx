import { formatRate } from "../lib/format";
import type { CompSummaryDisplay } from "../types";

export function CompsTable({ compSummary }: { compSummary: CompSummaryDisplay }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-600">
        Your comparables
      </h2>
      <p className="mb-3 text-sm text-slate-700">
        Median from your comps:{" "}
        <span className="font-semibold text-teal-900">
          {formatRate(compSummary.medianPerSqm, compSummary.unit)}
        </span>{" "}
        ({compSummary.count} listing{compSummary.count !== 1 ? "s" : ""})
      </p>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th className="py-2 pr-2">Rate</th>
            <th className="py-2">Note</th>
          </tr>
        </thead>
        <tbody>
          {compSummary.items.map((item, i) => (
            <tr key={i} className="border-b border-slate-100">
              <td className="py-2 pr-2 font-medium text-slate-800">
                {formatRate(item.perSqm, compSummary.unit)}
              </td>
              <td className="py-2 text-slate-600">{item.note || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
