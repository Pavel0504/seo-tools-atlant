// src/pages/modules/SiteStructurePage.tsx
import React from 'react';
import { Network } from 'lucide-react';
import type { SiteStructureChange } from '../../types';
import { formatDate, getRelativeTime, calculateHealthScore } from '../../types';

type PagesHistoryItem = { date: string; value: number };
type DuplicateItem = { id: string; url: string; duplicateOf: string; detectedAt: string };
type UnwantedParam = { param: string; example: string; count: number };

export default function SiteStructurePage(): JSX.Element {
  // -------------------------
  // --- Inline mock data ---
  // -------------------------
  const pagesCountHistory: PagesHistoryItem[] = [
    { date: '2025-12-18T08:00:00Z', value: 1240 },
    { date: '2025-12-19T08:00:00Z', value: 1243 },
    { date: '2025-12-20T08:00:00Z', value: 1245 },
    { date: '2025-12-21T08:00:00Z', value: 1242 },
    { date: '2025-12-22T08:00:00Z', value: 1248 },
    { date: '2025-12-23T08:00:00Z', value: 1255 },
    { date: '2025-12-24T08:00:00Z', value: 1260 }, // latest
  ];

  const duplicates: DuplicateItem[] = [
    {
      id: 'dup-1',
      url: 'https://atlantpro24.ru/catalog/product?a=1',
      duplicateOf: 'https://atlantpro24.ru/catalog/product',
      detectedAt: '2025-12-24T10:00:00Z',
    },
    {
      id: 'dup-2',
      url: 'https://atlantpro24.ru/blog/post-123?utm=campaign',
      duplicateOf: 'https://atlantpro24.ru/blog/post-123',
      detectedAt: '2025-12-23T11:30:00Z',
    },
  ];

  const urlStructureChanges: SiteStructureChange[] = [
    {
      id: 'ch-1',
      url: 'https://atlantpro24.ru/product/123',
      scanId: 'scan-1',
      discoveredAt: new Date('2025-12-23T09:00:00Z'),
      changeType: 'url-structure',
      previousValue: '/catalog/item/123',
      currentValue: '/product/123',
      affectedUrls: ['https://atlantpro24.ru/catalog/item/123'],
      severity: 'warning',
    } as unknown as SiteStructureChange,
    {
      id: 'ch-2',
      url: '',
      scanId: 'scan-2',
      discoveredAt: new Date('2025-12-24T08:00:00Z'),
      changeType: 'page-count',
      previousValue: 1245,
      currentValue: 1260,
      affectedUrls: [],
      severity: 'info',
    } as unknown as SiteStructureChange,
  ];

  const unwantedParams: UnwantedParam[] = [
    { param: 'utm_source', example: 'https://atlantpro24.ru/product/123?utm_source=ad', count: 54 },
    { param: 'sessionid', example: 'https://atlantpro24.ru/catalog?page=2&sessionid=abc', count: 7 },
  ];

  // Overall counts (used for health)
  const totalUrls = pagesCountHistory[pagesCountHistory.length - 1].value;
  const criticalIssues = 2; // mock
  const warnings = 5; // mock

  // -------------------------
  // --- Derived values ---
  // -------------------------
  const pagesCountCurrent = pagesCountHistory[pagesCountHistory.length - 1].value;
  const changeFromPrev =
    pagesCountHistory.length >= 2
      ? pagesCountCurrent - pagesCountHistory[pagesCountHistory.length - 2].value
      : 0;
  const changePct =
    pagesCountHistory.length >= 2 && pagesCountHistory[pagesCountHistory.length - 2].value > 0
      ? Math.round((changeFromPrev / pagesCountHistory[pagesCountHistory.length - 2].value) * 100)
      : 0;

  const healthScore = calculateHealthScore(totalUrls, criticalIssues, warnings);

  // -------------------------
  // --- UI helpers ---
  // -------------------------
  function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
    return (
      <div className="bg-white rounded-lg shadow p-4 flex flex-col">
        <div className="text-sm text-slate-500">{label}</div>
        <div className="mt-2 text-2xl font-semibold text-slate-900">{value}</div>
        {hint && <div className="mt-2 text-xs text-slate-400">{hint}</div>}
      </div>
    );
  }

  function MiniBars({ data }: { data: PagesHistoryItem[] }) {
    const max = Math.max(...data.map((d) => d.value), 1);
    return (
      <div className="flex items-end gap-2 h-20">
        {data.map((d) => {
          const pct = Math.round((d.value / max) * 100);
          return (
            <div key={d.date} className="flex-1 flex flex-col items-center">
              <div
                title={`${formatDate(new Date(d.date))}: ${d.value}`}
                className="w-full rounded-sm"
                style={{
                  height: `${Math.max(6, pct)}%`,
                  background: pct > 75 ? 'linear-gradient(180deg,#fee2e2,#ef4444)' : 'linear-gradient(180deg,#e0f2fe,#60a5fa)',
                  minHeight: 6,
                }}
              />
              <div className="text-[10px] text-slate-400 mt-1">
                {new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // -------------------------
  // --- Render UI ---
  // -------------------------
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-orange-100 p-3 rounded-xl">
          <Network className="w-6 h-6 text-orange-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Site Structure Monitoring</h1>
          <p className="text-sm text-slate-600">Pages Count Changes • New Duplicates • URL Structure Changes • Unwanted URL Parameters</p>
        </div>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Total pages (current)" value={pagesCountCurrent} hint={`Latest check: ${formatDate(new Date(pagesCountHistory[pagesCountHistory.length - 1].date))}`} />
        <StatCard label="Change vs previous" value={`${changePct >= 0 ? '+' : ''}${changePct}%`} hint={`${changeFromPrev >= 0 ? '+' : ''}${changeFromPrev} pages`} />
        <StatCard label="Structure health" value={`${healthScore}`} hint={healthScore >= 80 ? 'Excellent' : healthScore >= 60 ? 'Good' : healthScore >= 40 ? 'Fair' : 'Poor'} />
      </div>

      {/* Pages count chart */}
      <div className="bg-white p-6 rounded-xl shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-800">Pages count — last checks</h2>
          <div className="text-sm text-slate-500">updated {getRelativeTime(new Date(pagesCountHistory[pagesCountHistory.length - 1].date))}</div>
        </div>
        <MiniBars data={pagesCountHistory} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Duplicates */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-md font-semibold text-slate-800 mb-3">New Duplicate Pages</h3>
          {duplicates.length === 0 ? (
            <div className="text-sm text-slate-500">No new duplicates found</div>
          ) : (
            <div className="space-y-3">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-slate-500">
                    <th className="pb-2">URL</th>
                    <th className="pb-2">Duplicate of</th>
                    <th className="pb-2">Detected</th>
                  </tr>
                </thead>
                <tbody>
                  {duplicates.map((d) => (
                    <tr key={d.id} className="border-t">
                      <td className="py-2">
                        <a className="text-sky-600 hover:underline" href={d.url} target="_blank" rel="noreferrer">
                          {d.url}
                        </a>
                      </td>
                      <td className="py-2">{d.duplicateOf}</td>
                      <td className="py-2 text-slate-500">{formatDate(new Date(d.detectedAt))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* URL Structure Changes */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-md font-semibold text-slate-800 mb-3">URL Structure Changes</h3>
          {urlStructureChanges.length === 0 ? (
            <div className="text-sm text-slate-500">No structure changes detected</div>
          ) : (
            <ul className="space-y-3">
              {urlStructureChanges.map((c) => (
                <li key={c.id} className="p-3 border rounded-md">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">{c.changeType}</div>
                      <div className="text-xs text-slate-500">
                        {c.affectedUrls && c.affectedUrls.length > 0 ? `${c.affectedUrls.slice(0, 3).join(', ')}${c.affectedUrls.length > 3 ? ` +${c.affectedUrls.length - 3} more` : ''}` : '—'}
                      </div>
                      <div className="text-sm text-slate-600 mt-1">
                        {c.previousValue !== undefined ? `From: ${c.previousValue}` : ''}{c.currentValue !== undefined ? ` → To: ${c.currentValue}` : ''}
                      </div>
                    </div>
                    <div className="text-xs text-slate-400">{formatDate(c.discoveredAt as Date)}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Unwanted URL parameters */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="text-md font-semibold text-slate-800 mb-3">Unwanted URL Parameters</h3>
        {unwantedParams.length === 0 ? (
          <div className="text-sm text-slate-500">No unwanted parameters detected</div>
        ) : (
          <div className="grid gap-3">
            {unwantedParams.map((p) => (
              <div key={p.param} className="flex items-center justify-between p-3 border rounded-md">
                <div>
                  <div className="text-sm font-medium text-slate-700">{p.param}</div>
                  <div className="text-xs text-slate-500">{p.example}</div>
                </div>
                <div className="text-sm text-slate-600">{p.count} occurrences</div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
