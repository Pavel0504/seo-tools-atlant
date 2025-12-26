// src/pages/modules/IndexMonitoringPage.tsx
import React, { useMemo, useState } from 'react';
import { Globe, BarChart2 } from 'lucide-react';
import { formatDate, getRelativeTime, calculateHealthScore } from '../../types';

type IndexRow = { date: string; google: number; yandex: number };
type TopPath = { path: string; google: number; yandex: number };

export default function IndexMonitoringPage(): JSX.Element {
  // -------------------------
  // Inline mock data (front-end only)
  // -------------------------
  const indexHistory: IndexRow[] = [
    { date: '2025-12-17', google: 1180, yandex: 1198 },
    { date: '2025-12-18', google: 1185, yandex: 1200 },
    { date: '2025-12-19', google: 1190, yandex: 1205 },
    { date: '2025-12-20', google: 1198, yandex: 1210 },
    { date: '2025-12-21', google: 1202, yandex: 1215 },
    { date: '2025-12-22', google: 1210, yandex: 1220 },
    { date: '2025-12-23', google: 1215, yandex: 1225 },
    { date: '2025-12-24', google: 1220, yandex: 1230 },
  ];

  const topPaths: TopPath[] = [
    { path: '/', google: 1, yandex: 1 },
    { path: '/catalog', google: 220, yandex: 230 },
    { path: '/product', google: 560, yandex: 570 },
    { path: '/blog', google: 120, yandex: 125 },
    { path: '/info', google: 320, yandex: 325 },
  ];

  const totalPages = 1260;
  const criticalIssues = 2; // mock used by health calculation
  const warnings = 5;

  // -------------------------
  // Derived values
  // -------------------------
  const googleLatest = indexHistory[indexHistory.length - 1].google;
  const yandexLatest = indexHistory[indexHistory.length - 1].yandex;
  const googlePrev = indexHistory[indexHistory.length - 2]?.google ?? googleLatest;
  const yandexPrev = indexHistory[indexHistory.length - 2]?.yandex ?? yandexLatest;

  const coveragePct = Math.round(((googleLatest + yandexLatest) / 2 / Math.max(1, totalPages)) * 100);
  const healthScore = calculateHealthScore(totalPages, criticalIssues, warnings);

  // Tabs
  type Tab = 'overview' | 'yandex' | 'google' | 'dynamics';
  const [tab, setTab] = useState<Tab>('overview');

  // -------------------------
  // Helpers: small svg sparkline with two series
  // -------------------------
  function IndexSparkline({ data }: { data: IndexRow[] }) {
    const width = 480;
    const height = 64;
    const pad = 6;
    const max = Math.max(...data.map((r) => Math.max(r.google, r.yandex)), 1);
    const stepX = (width - pad * 2) / Math.max(1, data.length - 1);

    const toPoints = (series: number[]) =>
      series
        .map((v, i) => {
          const x = pad + stepX * i;
          const y = pad + (1 - v / max) * (height - pad * 2);
          return `${x},${y}`;
        })
        .join(' ');

    const googleSeries = data.map((d) => d.google);
    const yandexSeries = data.map((d) => d.yandex);

    return (
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
        {[0, 0.5, 1].map((t, i) => {
          const y = pad + t * (height - pad * 2);
          return <line key={i} x1={pad} x2={width - pad} y1={y} y2={y} stroke="#eef2ff" strokeWidth={1} />;
        })}
        <polyline fill="none" stroke="#60a5fa" strokeWidth={2} points={toPoints(yandexSeries)} strokeLinejoin="round" strokeLinecap="round" />
        <polyline fill="none" stroke="#34d399" strokeWidth={2} points={toPoints(googleSeries)} strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => {
          const x = pad + stepX * i;
          const gy = pad + (1 - d.google / max) * (height - pad * 2);
          const yy = pad + (1 - d.yandex / max) * (height - pad * 2);
          return (
            <g key={d.date}>
              <circle cx={x} cy={gy} r={2} fill="#34d399" />
              <circle cx={x} cy={yy} r={2} fill="#60a5fa" />
            </g>
          );
        })}
      </svg>
    );
  }

  function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
    return (
      <div className="p-3 border rounded-md bg-white">
        <div className="text-xs text-slate-500">{label}</div>
        <div className="text-2xl font-semibold text-slate-900">{value}</div>
        {hint && <div className="text-xs text-slate-400 mt-1">{hint}</div>}
      </div>
    );
  }

  // trend calc
  const calcTrend = (latest: number, prev: number) => {
    const delta = latest - prev;
    const pct = prev > 0 ? Math.round((delta / prev) * 100) : 0;
    return { delta, pct };
  };
  const googleTrend = calcTrend(googleLatest, googlePrev);
  const yandexTrend = calcTrend(yandexLatest, yandexPrev);

  // -------------------------
  // Render
  // -------------------------
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-emerald-50 p-3 rounded-xl">
          <Globe className="w-6 h-6 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Index Monitoring</h1>
          <p className="text-sm text-slate-600">Quick snapshots of how many pages are indexed in Yandex and Google</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Stat label="Google indexed" value={googleLatest.toLocaleString()} hint={`${googleTrend.delta >= 0 ? '+' : ''}${googleTrend.delta} (${googleTrend.pct}%) vs prev`} />
        <Stat label="Yandex indexed" value={yandexLatest.toLocaleString()} hint={`${yandexTrend.delta >= 0 ? '+' : ''}${yandexTrend.delta} (${yandexTrend.pct}%) vs prev`} />
        <Stat label="Coverage" value={`${coveragePct}%`} hint={`of total pages (${totalPages}) • health ${healthScore}`} />
      </div>

      <div className="bg-white p-4 rounded-xl shadow">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <BarChart2 className="w-5 h-5 text-slate-600" />
            <div>
              <div className="text-sm font-semibold text-slate-800">Indexation dynamics</div>
              <div className="text-xs text-slate-500">last {indexHistory.length} checks • last update {formatDate(new Date(indexHistory[indexHistory.length - 1].date))}</div>
            </div>
          </div>

          <div className="flex gap-2 border rounded px-2 py-1">
            {(['overview', 'yandex', 'google', 'dynamics'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`text-sm px-3 py-1 ${tab === t ? 'text-slate-900 border-b-2 border-sky-500' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {t === 'overview' ? 'Overview' : t === 'yandex' ? 'Yandex' : t === 'google' ? 'Google' : 'Dynamics'}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div>
          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="p-3 bg-slate-50 rounded">
                <IndexSparkline data={indexHistory} />
                <div className="flex gap-4 mt-3 text-xs text-slate-500">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#34d399]" /> Google</div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#60a5fa]" /> Yandex</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {topPaths.map((p) => (
                  <div key={p.path} className="p-3 border rounded text-sm bg-white">
                    <div className="font-medium text-slate-700">{p.path}</div>
                    <div className="text-xs text-slate-500">Google: {p.google} • Yandex: {p.yandex}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'yandex' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 border rounded bg-white">
                  <div className="text-xs text-slate-500">Yandex indexed (latest)</div>
                  <div className="text-xl font-semibold text-slate-900">{yandexLatest}</div>
                  <div className="text-xs text-slate-400 mt-1">Query: <code className="bg-slate-50 px-1 rounded">site:atlantpro24.ru</code></div>
                </div>

                <div className="p-3 border rounded bg-white">
                  <div className="text-xs text-slate-500">Recent Yandex events</div>
                  <ul className="text-sm text-slate-600 space-y-1 mt-2">
                    <li>2025-12-23 — Sitemap processed: +5</li>
                    <li>2025-12-20 — Crawling uptick on /product</li>
                    <li>2025-12-18 — Temporary robots block detected (resolved)</li>
                  </ul>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded">
                <IndexSparkline data={indexHistory} />
              </div>
            </div>
          )}

          {tab === 'google' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 border rounded bg-white">
                  <div className="text-xs text-slate-500">Google indexed (latest)</div>
                  <div className="text-xl font-semibold text-slate-900">{googleLatest}</div>
                  <div className="text-xs text-slate-400 mt-1">Use Search Console for detailed coverage</div>
                </div>

                <div className="p-3 border rounded bg-white">
                  <div className="text-xs text-slate-500">Recent Google events</div>
                  <ul className="text-sm text-slate-600 space-y-1 mt-2">
                    <li>2025-12-24 — Incremental indexing of new products (+5)</li>
                    <li>2025-12-21 — Canonical conflicts found on 3 pages</li>
                    <li>2025-12-19 — Mobile crawling adjustments</li>
                  </ul>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded">
                <IndexSparkline data={indexHistory} />
              </div>
            </div>
          )}

          {tab === 'dynamics' && (
            <div className="space-y-4">
              <div className="p-3 bg-slate-50 rounded">
                <IndexSparkline data={indexHistory} />
              </div>

              <div className="bg-white border rounded p-3">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-500">
                      <th className="pb-2 text-left">Date</th>
                      <th className="pb-2 text-right">Google</th>
                      <th className="pb-2 text-right">Yandex</th>
                    </tr>
                  </thead>
                  <tbody>
                    {indexHistory.map((r) => (
                      <tr key={r.date} className="border-t">
                        <td className="py-2">{r.date}</td>
                        <td className="py-2 text-right">{r.google}</td>
                        <td className="py-2 text-right">{r.yandex}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
