import React from "react";

interface Props {
  type: "commodity" | "financial";
}

const COMMODITY_ROWS = [
  { legacy: "Commercials", disaggregated: "Producer/Merchant + Swap Dealers", description: "Hedgers institucionales" },
  { legacy: "Non-Commercials / Funds", disaggregated: "Managed Money + Other Reportables", description: "Fondos especulativos y otros" },
  { legacy: "Non-Reportable", disaggregated: "Non-Reportable", description: "Participantes bajo umbral" },
];

const FINANCIAL_ROWS = [
  { legacy: "Dealer Intermediary", disaggregated: "Dealer", description: "Bancos e intermediarios" },
  { legacy: "Asset Manager", disaggregated: "Asset Manager", description: "Institucional largo plazo" },
  { legacy: "Non-Commercial / Funds", disaggregated: "Leveraged Funds", description: "Fondos especulativos" },
  { legacy: "Other Reportables", disaggregated: "Other Reportables", description: "Otros grandes participantes" },
  { legacy: "Non-Reportable", disaggregated: "Nonreportable", description: "Participantes bajo umbral" },
];

export default function LegacyEquivalencePanel({ type }: Props) {
  const rows = type === "commodity" ? COMMODITY_ROWS : FINANCIAL_ROWS;

  return (
    <div className="mb-6 bg-slate-900/60 border border-slate-800 rounded-xl p-4">
      <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-3">
        Equivalencias — Términos legacy vs. grupos Disaggregated
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs font-mono">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="text-left pb-2 pr-6 text-slate-500 font-normal whitespace-nowrap">Término Legacy (Classic)</th>
              <th className="text-left pb-2 pr-6 text-slate-500 font-normal whitespace-nowrap">Grupo Disaggregated</th>
              <th className="text-left pb-2 text-slate-500 font-normal whitespace-nowrap">Descripción</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.legacy} className="border-b border-slate-800/40">
                <td className="py-1.5 pr-6 text-slate-300 whitespace-nowrap">{r.legacy}</td>
                <td className="py-1.5 pr-6 text-slate-400 whitespace-nowrap">{r.disaggregated}</td>
                <td className="py-1.5 text-slate-500 whitespace-nowrap">{r.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {type === "commodity" && (
        <>
          <p className="mt-3 text-[10px] font-mono text-slate-600 border-t border-slate-800 pt-2">
            ℹ Las líneas agregadas &quot;Non-Commercials Net&quot; y &quot;Commercials Net&quot; en el gráfico combinado son equivalentes CFTC classic — disponibles desde 2017 (cuando se incorporaron columnas Other Reportables al formato Disaggregated).
          </p>
          <p className="mt-1 text-[10px] font-mono text-slate-600">
            ⚠ Datos pre-2006: el CFTC publicó el formato Disaggregated recién en 2006. Los datos anteriores usan mapeo Legacy → columnas Disaggregated (Non-Commercial → Managed Money, Commercial → Producer/Merchant). Swap Dealers es NULL antes de 2006.
          </p>
        </>
      )}
    </div>
  );
}
