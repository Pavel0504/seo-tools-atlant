// src/pages/modules/CoreWebVitalsPage.tsx
import React, { useMemo, useState } from 'react';
import { Activity, Zap, Layers } from 'lucide-react';
import {
  formatDate,
  getRelativeTime,
  getCoreWebVitalRating,
  CORE_WEB_VITALS_THRESHOLDS,
  CWV_RATING_COLORS,
} from '../../types';

type MetricKey = 'lcp' | 'fid' | 'cls';

type VitalsRow = {
  id: string;
  url: string;
  lcp: number; // ms
  fid: number; // ms
  cls: number; // unitless
  measuredAt: string;
};

function MetricIcon({ metric }: { metric: MetricKey }) {
  if (metric === 'lcp') return <Activity className="w-5 h-5 text-emerald-600" />;
  if (metric === 'fid') return <Zap className="w-5 h-5 text-purple-600" />;
  return <Layers className="w-5 h-5 text-yellow-600" />;
}

function RatingPill({ rating }: { rating: 'good' | 'needs-improvement' | 'poor' }) {
  const color = CWV_RATING_COLORS[rating];
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded ${color.bg} ${color.text} ${color.border}`}>
      {rating === 'needs-improvement' ? 'Needs improvement' : rating.charAt(0).toUpperCase() + rating.slice(1)}
    </span>
  );
}

export default function CoreWebVitalsPage(): JSX.Element {
  // -------------------------
  // Inline mock data (front-end only)
  // -------------------------
  const vitalsRows: VitalsRow[] = [
    { id: 'v1', url: 'https://atlantpro24.ru/', lcp: 1800, fid: 85, cls: 0.06, measuredAt: '2025-12-24T08:00:00Z' },
    { id: 'v2', url: 'https://atlantpro24.ru/product/123', lcp: 5200, fid: 120, cls: 0.22, measuredAt: '2025-12-24T08:05:00Z' },
    { id: 'v3', url: 'https://atlantpro24.ru/catalog', lcp: 3200, fid: 95, cls: 0.12, measuredAt: '2025-12-24T08:10:00Z' },
    { id: 'v4', url: 'https://atlantpro24.ru/blog/post-55', lcp: 2400, fid: 60, cls: 0.03, measuredAt: '2025-12-24T08:15:00Z' },
    { id: 'v5', url: 'https://atlantpro24.ru/info/page-7', lcp: 1500, fid: 40, cls: 0.01, measuredAt: '2025-12-24T08:20:00Z' },
    { id: 'v6', url: 'https://atlantpro24.ru/product/999', lcp: 4200, fid: 340, cls: 0.45, measuredAt: '2025-12-24T08:25:00Z' },
  ];

  // -------------------------
  // UI state: which metric tab
  // -------------------------
  const [metric, setMetric] = useState<MetricKey>('lcp');

  // -------------------------
  // Derived metrics & distributions
  // -------------------------
  const distribution = useMemo(() => {
    const counts = { good: 0, 'needs-improvement': 0, poor: 0 } as Record<string, number>;
    vitalsRows.forEach((r) => {
      const val = metric === 'lcp' ? r.lcp : metric === 'fid' ? r.fid : r.cls;
      const rating = getCoreWebVitalRating(metric, val) as 'good' | 'needs-improvement' | 'poor';
      counts[rating] += 1;
    });
    const total = vitalsRows.length || 1;
    return {
      good: Math.round((counts.good / total) * 100),
      needsImprovement: Math.round((counts['needs-improvement'] / total) * 100),
      poor: Math.round((counts.poor / total) * 100),
      counts,
      total,
    };
  }, [metric, vitalsRows]);

  // Sparkline data for selected metric
  const sparklineData = useMemo(() => {
    // use last N points (by measuredAt)
    const sorted = [...vitalsRows].sort((a, b) => new Date(a.measuredAt).getTime() - new Date(b.measuredAt).getTime());
    return sorted.map((r) => {
      const value = metric === 'lcp' ? r.lcp : metric === 'fid' ? r.fid : r.cls;
      return { x: r.measuredAt, y: value, url: r.url };
    });
  }, [metric, vitalsRows]);

  // Recommendations per metric
  const recommendations: Record<MetricKey, string[]> = {
    lcp: [
      'Serve largest content (hero image/video) from a CDN and with proper caching headers.',
      'Optimize and defer non-critical JavaScript to reduce render-blocking.',
      'Preload key fonts/images and use responsive images (srcset).',
      'Ensure server response time is fast (use caching, remove slow DB queries).',
    ],
    fid: [
      'Break up long tasks into smaller async chunks; use requestIdleCallback where appropriate.',
      'Defer third-party scripts and widgets that block main thread.',
      'Use web workers for heavy computations.',
      'Minimize JavaScript bundle size and avoid heavy reflows on initial load.',
    ],
    cls: [
      'Always include width/height attributes or CSS aspect-ratio on images and iframes.',
      'Reserve space for ads, embeds, and dynamically injected content.',
      'Avoid inserting content above existing content unless it’s in response to user interaction.',
      'Use font-display:swap to reduce layout shifts caused by webfonts.',
    ],
  };

  // Small helpers
  function MetricLabel(m: MetricKey) {
    if (m === 'lcp') return 'LCP (ms)';
    if (m === 'fid') return 'FID (ms)';
    return 'CLS';
  }

  // Simple sparkline SVG
  function Sparkline({ points }: { points: { x: string; y: number }[] }) {
    const width = 460;
    const height = 56;
    const padding = 6;
    const vals = points.map((p) => p.y);
    const max = Math.max(...vals, 1);
    const min = Math.min(...vals, 0);
    const range = Math.max(max - min, 1);
    const stepX = (width - padding * 2) / Math.max(1, points.length - 1);

    const path = points
      .map((p, i) => {
        const x = padding + stepX * i;
        const y = padding + (1 - (p.y - min) / range) * (height - padding * 2);
        return `${x},${y}`;
      })
      .join(' ');

    return (
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
        {/* grid */}
        {[0, 0.5, 1].map((t, idx) => {
          const y = padding + t * (height - padding * 2);
          return <line key={idx} x1={padding} x2={width - padding} y1={y} y2={y} stroke="#f1f5f9" strokeWidth={1} />;
        })}
        <polyline fill="none" stroke="#0ea5a3" strokeWidth={2} points={path} strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => {
          const x = padding + stepX * i;
          const y = padding + (1 - (p.y - min) / range) * (height - padding * 2);
          return <circle key={p.x} cx={x} cy={y} r={2} fill="#0ea5a3" />;
        })}
      </svg>
    );
  }

  // -------------------------
  // Render
  // -------------------------
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-emerald-50 p-3 rounded-xl">
          <MetricIcon metric={metric} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Core Web Vitals</h1>
          <p className="text-sm text-slate-600">LCP, FID and CLS measurements across key pages — distribution and improvement tips</p>
        </div>
      </div>

      {/* Tabs for metrics */}
      <div className="flex items-center gap-3">
        {(['lcp', 'fid', 'cls'] as MetricKey[]).map((m) => (
          <button
            key={m}
            onClick={() => setMetric(m)}
            className={`px-3 py-2 rounded-md text-sm font-medium ${metric === m ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <div className="flex items-center gap-2">
              <MetricIcon metric={m} />
              <span>{MetricLabel(m)}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Dashboard: distribution */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-md shadow">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-xs text-slate-500">Distribution ({distribution.total} pages)</div>
              <div className="text-lg font-semibold text-slate-900">{MetricLabel(metric)}</div>
            </div>
            <div className="text-sm text-slate-500">{getRelativeTime(new Date())}</div>
          </div>

          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-600">Good</div>
              <div className="text-sm font-semibold text-slate-900">{distribution.good}%</div>
            </div>
            <div className="w-full bg-slate-100 rounded h-2 overflow-hidden">
              <div style={{ width: `${distribution.good}%` }} className="h-2 bg-green-400" />
            </div>

            <div className="flex items-center justify-between mt-2">
              <div className="text-sm text-slate-600">Needs improvement</div>
              <div className="text-sm font-semibold text-slate-900">{distribution.needsImprovement}%</div>
            </div>
            <div className="w-full bg-slate-100 rounded h-2 overflow-hidden">
              <div style={{ width: `${distribution.needsImprovement}%` }} className="h-2 bg-yellow-400" />
            </div>

            <div className="flex items-center justify-between mt-2">
              <div className="text-sm text-slate-600">Poor</div>
              <div className="text-sm font-semibold text-slate-900">{distribution.poor}%</div>
            </div>
            <div className="w-full bg-slate-100 rounded h-2 overflow-hidden">
              <div style={{ width: `${distribution.poor}%` }} className="h-2 bg-red-400" />
            </div>
          </div>
        </div>

        {/* Sparkline */}
        <div className="bg-white p-4 rounded-md shadow">
          <div className="text-xs text-slate-500 mb-2">Recent {MetricLabel(metric)} values</div>
          <div className="mb-2">
            <Sparkline points={sparklineData} />
          </div>
          <div className="text-xs text-slate-500">Latest sample: {formatDate(new Date(vitalsRows[0].measuredAt))}</div>
        </div>

        {/* Summary */}
        <div className="bg-white p-4 rounded-md shadow">
          <div className="text-sm text-slate-600">Quick summary</div>
          <div className="mt-3">
            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-500">Threshold (Good)</div>
              <div className="text-sm font-medium text-slate-900">
                {metric === 'lcp'
                  ? `${CORE_WEB_VITALS_THRESHOLDS.LCP.GOOD} ms`
                  : metric === 'fid'
                  ? `${CORE_WEB_VITALS_THRESHOLDS.FID.GOOD} ms`
                  : `${CORE_WEB_VITALS_THRESHOLDS.CLS.GOOD}`}
              </div>
            </div>

            <div className="mt-3">
              <div className="text-xs text-slate-500">Top issues (mock)</div>
              <ul className="list-disc list-inside text-sm text-slate-600 mt-2 space-y-1">
                <li>High LCP on product pages due to large hero images</li>
                <li>Long tasks causing high FID on interactive widgets</li>
                <li>Layout shifts from late-loaded ads and images</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Table of pages */}
      <div className="bg-white p-4 rounded-md shadow">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Pages — {MetricLabel(metric)}</h2>
            <div className="text-xs text-slate-500">Measured samples and rating</div>
          </div>
          <div className="text-xs text-slate-500">Last updated {getRelativeTime(new Date())}</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-2">URL</th>
                <th className="pb-2">Value</th>
                <th className="pb-2">Rating</th>
                <th className="pb-2">Measured</th>
              </tr>
            </thead>
            <tbody>
              {vitalsRows.map((r) => {
                const value = metric === 'lcp' ? r.lcp : metric === 'fid' ? r.fid : r.cls;
                const rating = getCoreWebVitalRating(metric, value) as 'good' | 'needs-improvement' | 'poor';
                return (
                  <tr key={r.id} className="border-t">
                    <td className="py-2 break-all">
                      <a className="text-sky-600 hover:underline" href={r.url} target="_blank" rel="noreferrer">
                        {r.url}
                      </a>
                    </td>
                    <td className="py-2 text-slate-700">{metric === 'cls' ? value.toFixed(2) : `${value} ms`}</td>
                    <td className="py-2">
                      <RatingPill rating={rating} />
                    </td>
                    <td className="py-2 text-xs text-slate-500">{formatDate(new Date(r.measuredAt))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white p-4 rounded-md shadow">
        <h3 className="text-lg font-semibold text-slate-800 mb-2">Recommendations to improve {MetricLabel(metric)}</h3>
        <div className="text-sm text-slate-600 space-y-2">
          {recommendations[metric].map((rec, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="text-slate-400 mt-0.5">{i + 1}.</div>
              <div>{rec}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 text-xs text-slate-500">
          Tip: prioritize pages marked <span className="font-medium">Poor</span> first — they impact user experience most.
        </div>
      </div>

    </div>
  );
}
