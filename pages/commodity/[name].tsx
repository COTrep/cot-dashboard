import React, { useEffect, useState, useCallback } from "react";
import type { NextPage, GetServerSideProps } from "next";
import Head from "next/head";
import dynamic from "next/dynamic";
import Layout from "../../components/Layout";
import FilterBar from "../../components/FilterBar";
import ExportButtons from "../../components/ExportButtons";
import LegacyEquivalencePanel from "../../components/charts/LegacyEquivalencePanel";
import ChartCard from "../../components/ChartCard";
import { ChartSkeleton, Spinner } from "../../components/ui/Skeletons";
import { fetchCommodityData } from "../../lib/queries";
import { unslugify, formatDate, formatNumber } from "../../utils/format";
import type { CotRow } from "../../lib/types";

const ProducerMerchantChart = dynamic(
  () => import("../../components/charts/ProducerMerchantChart"),
  { ssr: false, loading: () => <ChartSkeleton /> }
);
const SwapDealersChart = dynamic(
  () => import("../../components/charts/SwapDealersChart"),
  { ssr: false, loading: () => <ChartSkeleton /> }
);
const ManagedMoneyChart = dynamic(
  () => import("../../components/charts/ManagedMoneyChart"),
  { ssr: false, loading: () => <ChartSkeleton /> }
);
const CommodityOtherReportablesChart = dynamic(
  () => import("../../components/charts/CommodityOtherReportablesChart"),
  { ssr: false, loading: () => <ChartSkeleton /> }
);
const CommodityNonreportableChart = dynamic(
  () => import("../../components/charts/CommodityNonreportableChart"),
  { ssr: false, loading: () => <ChartSkeleton /> }
);
const TradersBreakdownChart = dynamic(
  () => import("../../components/charts/TradersBreakdownChart"),
  { ssr: false, loading: () => <ChartSkeleton /> }
);
const CommodityCombinedNetChart = dynamic(
  () => import("../../components/charts/CommodityCombinedNetChart"),
  { ssr: false, loading: () => <ChartSkeleton /> }
);
const OpenInterestChart = dynamic(
  () => import("../../components/charts/OpenInterestChart"),
  { ssr: false, loading: () => <ChartSkeleton /> }
);
const ClassicCOTChart = dynamic(
  () => import("../../components/charts/ClassicCOTChart"),
  { ssr: false, loading: () => <ChartSkeleton /> }
);

interface Props { commodityName: string; }

function StatBadge({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-surface-900 border border-surface-800 rounded-xl px-4 py-3">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className={`text-xl font-mono font-bold ${color}`}>{formatNumber(value)}</p>
    </div>
  );
}


const CommodityPage: NextPage<Props> = ({ commodityName }) => {
  const [data, setData] = useState<CotRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [filterVersion, setFilterVersion] = useState(0);
  const [viewMode, setViewMode] = useState<"disaggregated" | "classic">("disaggregated");

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchCommodityData(commodityName, dateFrom || undefined, dateTo || undefined)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [commodityName, dateFrom, dateTo]);

  useEffect(() => { loadData(); }, [loadData]);

  const latest = data[data.length - 1];
  const dataLength = data.length;
  const disaggregatedData = data.filter(r => r.as_of_date_in_form_yyyymmdd >= "2006-01-01");

  return (
    <>
      <Head><title>{commodityName} — COT Analytics</title></Head>

      <Layout selectedCommodity={commodityName}>
        <div className="px-8 py-8 max-w-[1200px] mx-auto">
          {/* Header */}
          <div className="mb-6">
            <a href="/" className="text-xs text-slate-500 hover:text-brand-400 font-mono transition-colors inline-flex items-center gap-1 mb-3">
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M19 12H5M12 5l-7 7 7 7" />
              </svg>
              Dashboard
            </a>
            <h1 className="font-display text-2xl font-bold text-white leading-tight">{commodityName}</h1>
            {latest && (
              <p className="text-slate-400 text-sm mt-1 font-mono">
                Latest data: {formatDate(latest.as_of_date_in_form_yyyymmdd)} · {data.length} weeks loaded
              </p>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-surface-800">
            <FilterBar
              dateFrom={dateFrom}
              dateTo={dateTo}
              onDateFromChange={(v) => { setDateFrom(v); setFilterVersion(n => n + 1); }}
              onDateToChange={(v) => { setDateTo(v); setFilterVersion(n => n + 1); }}
              onReset={() => { setDateFrom(""); setDateTo(""); setFilterVersion(n => n + 1); }}
            />
            <ExportButtons rows={data} filenameBase={`cot_${commodityName.slice(0, 30)}`} />
          </div>

          {/* Error */}
          {error && (
            <div className="bg-rose-900/30 border border-rose-700 text-rose-300 rounded-xl px-5 py-4 mb-6 text-sm">
              <strong>Error:</strong> {error}
            </div>
          )}

          {loading ? (
            <Spinner />
          ) : latest ? (
            <>
              {/* KPI badges */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
                <StatBadge label="Open Interest" value={latest.open_interest_all} color="text-white" />
                <StatBadge label="Prod/Merc Long" value={latest.prod_merc_positions_long_all} color="text-emerald-400" />
                <StatBadge label="Prod/Merc Short" value={latest.prod_merc_positions_short_all} color="text-rose-400" />
                <StatBadge label="MM Long" value={latest.m_money_positions_long_all} color="text-sky-400" />
                <StatBadge label="MM Short" value={latest.m_money_positions_short_all} color="text-amber-400" />
              </div>

              {/* View mode toggle */}
              <div className="flex items-center gap-2 mb-5">
                <span className="text-xs text-slate-500 font-mono uppercase tracking-wider mr-1">Vista:</span>
                <button
                  onClick={() => setViewMode("disaggregated")}
                  className={`px-3 py-1.5 text-xs font-mono font-semibold rounded border transition-colors ${
                    viewMode === "disaggregated"
                      ? "bg-brand-600 border-brand-500 text-white"
                      : "bg-transparent border-surface-700 text-slate-400 hover:border-brand-500 hover:text-slate-200"
                  }`}
                >
                  Disaggregated COT
                </button>
                <button
                  onClick={() => setViewMode("classic")}
                  className={`px-3 py-1.5 text-xs font-mono font-semibold rounded border transition-colors ${
                    viewMode === "classic"
                      ? "bg-brand-600 border-brand-500 text-white"
                      : "bg-transparent border-surface-700 text-slate-400 hover:border-brand-500 hover:text-slate-200"
                  }`}
                >
                  Legacy COT
                </button>
              </div>

              {/* Charts */}
              <div className="space-y-5">
                {viewMode === "disaggregated" ? (
                  <>
                    <ChartCard title="Producer/Merchant (Commercials)" subtitle="Long, Short y Neto — hedgers institucionales · desde 2006 (formato Disaggregated)" showNetToggle dataLength={disaggregatedData.length}>
                      {({ dzStart, netOnly }) => (
                        <ProducerMerchantChart key={filterVersion} data={disaggregatedData} start={dzStart} netOnly={netOnly} />
                      )}
                    </ChartCard>

                    <ChartCard title="Swap Dealers (parte de Commercials)" subtitle="Long, Short y Neto — intermediarios de swap · desde 2006" showNetToggle dataLength={disaggregatedData.length}>
                      {({ dzStart, netOnly }) => (
                        <SwapDealersChart key={filterVersion} data={disaggregatedData} start={dzStart} netOnly={netOnly} />
                      )}
                    </ChartCard>

                    <ChartCard title="Managed Money" subtitle="Long, Short y Neto — fondos especulativos · desde 2006 (formato Disaggregated)" showNetToggle dataLength={disaggregatedData.length}>
                      {({ dzStart, netOnly }) => (
                        <ManagedMoneyChart key={filterVersion} data={disaggregatedData} start={dzStart} netOnly={netOnly} />
                      )}
                    </ChartCard>

                    <ChartCard title="Other Reportables" subtitle="Long, Short y Neto — otros reportables (no commercials, no MM)" showNetToggle dataLength={disaggregatedData.length}>
                      {({ dzStart, netOnly }) => (
                        <CommodityOtherReportablesChart key={filterVersion} data={disaggregatedData} start={dzStart} netOnly={netOnly} />
                      )}
                    </ChartCard>

                    <ChartCard title="Non-Reportable" subtitle="Long, Short y Neto — posiciones no reportables (pequeños especuladores)" showNetToggle dataLength={disaggregatedData.length}>
                      {({ dzStart, netOnly }) => (
                        <CommodityNonreportableChart key={filterVersion} data={disaggregatedData} start={dzStart} netOnly={netOnly} />
                      )}
                    </ChartCard>

                    <ChartCard title="Posiciones Netas Combinadas" subtitle="Neto de cada grupo superpuesto — click en leyenda para mostrar/ocultar" dataLength={disaggregatedData.length}>
                      {({ dzStart }) => (
                        <CommodityCombinedNetChart key={filterVersion} data={disaggregatedData} start={dzStart} />
                      )}
                    </ChartCard>

                    <ChartCard title="Número de Traders por Categoría" subtitle="Participantes activos — máximo de long/short por grupo · desde 2006" dataLength={disaggregatedData.length}>
                      {({ dzStart }) => (
                        <TradersBreakdownChart key={filterVersion} data={disaggregatedData} start={dzStart} />
                      )}
                    </ChartCard>
                  </>
                ) : (
                  <>
                    <ChartCard title="Posiciones Netas Clásicas (Formato Legado)" subtitle="Commercial · Non-Commercial · Non-Reportable — vista COT tradicional desde 1986" dataLength={dataLength}>
                      {() => (
                        <ClassicCOTChart key={filterVersion} data={data} />
                      )}
                    </ChartCard>
                    <LegacyEquivalencePanel type="commodity" />
                  </>
                )}

                <ChartCard title="Open Interest" subtitle="Total de contratos abiertos" dataLength={dataLength}>
                  {({ dzStart }) => (
                    <OpenInterestChart key={filterVersion} data={data} start={dzStart} />
                  )}
                </ChartCard>
              </div>

              {/* Raw data table */}
              <div className="mt-6 bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-surface-800">
                  <h2 className="font-display font-semibold text-white text-sm">Raw Data</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs font-mono">
                    <thead>
                      <tr className="border-b border-surface-800 text-slate-500">
                        {["Date", "Open Interest", "Comm. Long", "Comm. Short", "Comm. Net", "MM Long", "MM Short", "MM Net", "Traders"].map((h) => (
                          <th key={h} className="px-4 py-2.5 text-right first:text-left whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[...data].reverse().slice(0, 52).map((r, i) => {
                        const commNet = r.prod_merc_positions_long_all - r.prod_merc_positions_short_all;
                        const mmNet = r.m_money_positions_long_all - r.m_money_positions_short_all;
                        return (
                          <tr key={i} className="border-b border-surface-800/50 hover:bg-surface-800/40 transition-colors">
                            <td className="px-4 py-2 text-slate-400">{formatDate(r.as_of_date_in_form_yyyymmdd)}</td>
                            <td className="px-4 py-2 text-right text-slate-200">{r.open_interest_all.toLocaleString()}</td>
                            <td className="px-4 py-2 text-right text-emerald-400">{r.prod_merc_positions_long_all.toLocaleString()}</td>
                            <td className="px-4 py-2 text-right text-rose-400">{r.prod_merc_positions_short_all.toLocaleString()}</td>
                            <td className={`px-4 py-2 text-right font-semibold ${commNet >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                              {commNet >= 0 ? "+" : ""}{commNet.toLocaleString()}
                            </td>
                            <td className="px-4 py-2 text-right text-sky-400">{r.m_money_positions_long_all.toLocaleString()}</td>
                            <td className="px-4 py-2 text-right text-amber-400">{r.m_money_positions_short_all.toLocaleString()}</td>
                            <td className={`px-4 py-2 text-right font-semibold ${mmNet >= 0 ? "text-sky-400" : "text-amber-400"}`}>
                              {mmNet >= 0 ? "+" : ""}{mmNet.toLocaleString()}
                            </td>
                            <td className="px-4 py-2 text-right text-slate-500">{r.traders_tot_all.toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {data.length > 52 && (
                  <p className="px-5 py-3 text-xs text-slate-600 border-t border-surface-800">
                    Showing last 52 weeks in table. Export to see all {data.length} rows.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-24 text-slate-600">
              <p className="font-mono">No data found for this market.</p>
            </div>
          )}
        </div>
      </Layout>
    </>
  );
};

export const getServerSideProps: GetServerSideProps<Props> = async ({ params }) => {
  const name = params?.name as string;
  return { props: { commodityName: unslugify(name) } };
};

export default CommodityPage;
