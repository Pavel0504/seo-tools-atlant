// src/pages/modules/IndexationPage.tsx
import React, { useMemo, useState } from 'react';
import { Search, Slack, ShieldCheck, AlertTriangle } from 'lucide-react';
import { formatDate, getRelativeTime } from '../../types';

type RobotsEntry = {
  url: string;
  matchedRule: string | null;
  isBlocked: boolean;
  discoveredAt: string;
  notes?: string;
};

type NoindexEntry = {
  url: string;
  directiveSource: 'meta' | 'header' | 'x-robots';
  discoveredAt: string;
  reason?: string;
};

type ConflictEntry = {
  url: string;
  robotsDirective?: string | null; // e.g. Disallow: /private
  metaRobots?: string | null; // e.g. noindex
  canonical?: string | null;
  discoveredAt: string;
  note?: string;
};

export default function IndexationPage(): JSX.Element {
  // -------------------------
  // Inline mock data (front-end only)
  // -------------------------
  const robotsSample: RobotsEntry[] = [
    { url: 'https://atlantpro24.ru/admin', matchedRule: 'Disallow: /admin', isBlocked: true, discoveredAt: '2025-12-24T08:00:00Z', notes: 'Admin area — intentionally blocked' },
    { url: 'https://atlantpro24.ru/checkout', matchedRule: 'Disallow: /checkout', isBlocked: true, discoveredAt: '2025-12-23T11:00:00Z' },
    { url: 'https://atlantpro24.ru/product/123', matchedRule: null, isBlocked: false, discoveredAt: '2025-12-24T09:10:00Z' },
    { url: 'https://atlantpro24.ru/special/promo', matchedRule: 'Disallow: /special', isBlocked: true, discoveredAt: '2025-12-20T07:20:00Z', notes: 'Promos temporarily blocked' },
  ];

  const noindexSample: NoindexEntry[] = [
    { url: 'https://atlantpro24.ru/privacy', directiveSource: 'meta', discoveredAt: '2025-12-24T09:00:00Z', reason: 'Privacy page intentionally noindex' },
    { url: 'https://atlantpro24.ru/temp/landing', directiveSource: 'meta', discoveredAt: '2025-12-22T10:30:00Z', reason: 'Campaign landing — exclude until published' },
    { url: 'https://atlantpro24.ru/blog/draft-post', directiveSource: 'header', discoveredAt: '2025-12-21T12:15:00Z', reason: 'Draft article' },
  ];

  const conflictsSample: ConflictEntry[] = [
    {
      url: 'https://atlantpro24.ru/catalog?page=2',
      robotsDirective: 'Allow: /catalog',
      metaRobots: 'noindex',
      canonical: 'https://atlantpro24.ru/catalog',
      discoveredAt: '2025-12-23T14:00:00Z',
      note: 'Pagination canonicalizes to page 1 but meta noindex present: conflicting signals.',
    },
    {
      url: 'https://atlantpro24.ru/product/old-456',
      robotsDirective: 'Allow: /product',
      metaRobots: 'index',
      canonical: 'https://atlantpro24.ru/product/456',
      discoveredAt: '2025-12-20T08:45:00Z',
      note: 'Duplicate product canonical points elsewhere; consider redirects.',
    },
  ];

  // -------------------------
  // Derived stats
  // -------------------------
  const totalRobots = robotsSample.length;
  const blockedCount = robotsSample.filter((r) => r.isBlocked).length;
  const totalNoindex = noindexSample.length;
  const totalConflicts = conflictsSample.length;

  // Tabs: robots / noindex / conflicts
  type Tab = 'robots' | 'noindex' | 'conflicts';
  const [activeTab, setActiveTab] = useState<Tab>('robots');

  // Search & simple filter
  const [search, setSearch] = useState('');

  const filteredRobots = useMemo(
    () => robotsSample.filter((r) => (search ? r.url.includes(search) : true)),
    [robotsSample, search]
  );
  const filteredNoindex = useMemo(
    () => noindexSample.filter((n) => (search ? n.url.includes(search) : true)),
    [noindexSample, search]
  );
  const filteredConflicts = useMemo(
    () => conflictsSample.filter((c) => (search ? c.url.includes(search) : true)),
    [conflictsSample, search]
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-amber-100 p-3 rounded-xl">
          <Search className="w-6 h-6 text-amber-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Indexation Issues</h1>
          <p className="text-sm text-slate-600">Robots.txt blocks, noindex pages and robots/meta conflicts</p>
        </div>
      </div>

      {/* Top summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow">
          <div className="text-xs text-slate-500">Robots rules checked</div>
          <div className="text-2xl font-semibold text-slate-900">{totalRobots}</div>
          <div className="text-xs text-slate-500 mt-2">Blocked: <span className="font-medium text-red-600">{blockedCount}</span></div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <div className="text-xs text-slate-500">Pages with noindex</div>
          <div className="text-2xl font-semibold text-slate-900">{totalNoindex}</div>
          <div className="text-xs text-slate-500 mt-2">Check whether each should remain excluded</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <div className="text-xs text-slate-500">Robots vs meta conflicts</div>
          <div className="text-2xl font-semibold text-slate-900">{totalConflicts}</div>
          <div className="text-xs text-slate-500 mt-2">Conflicting signals may confuse crawlers</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <div className="text-xs text-slate-500">Last scan</div>
          <div className="text-2xl font-semibold text-slate-900">Today</div>
          <div className="text-xs text-slate-500 mt-2">Updated {getRelativeTime(new Date())}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('robots')}
              className={`px-3 py-2 rounded-md text-sm ${activeTab === 'robots' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <div className="flex items-center gap-2">
                <Slack className="w-4 h-4 text-slate-600" />
                <span>Robots.txt ({totalRobots})</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('noindex')}
              className={`px-3 py-2 rounded-md text-sm ${activeTab === 'noindex' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-slate-600" />
                <span>Noindex ({totalNoindex})</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('conflicts')}
              className={`px-3 py-2 rounded-md text-sm ${activeTab === 'conflicts' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <span>Conflicts ({totalConflicts})</span>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search URLs..."
              className="border rounded px-3 py-1 text-sm w-64"
            />
            <div className="text-xs text-slate-500">Updated {formatDate(new Date())}</div>
          </div>
        </div>

        {/* Tab content */}
        <div>
          {activeTab === 'robots' && (
            <div className="space-y-4">
              {filteredRobots.length === 0 ? (
                <div className="text-sm text-slate-500">No robots.txt entries in the current sample.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-500">
                        <th className="pb-2">URL</th>
                        <th className="pb-2">Rule</th>
                        <th className="pb-2">Blocked</th>
                        <th className="pb-2">Detected</th>
                        <th className="pb-2">Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRobots.map((r) => (
                        <tr key={r.url} className="border-t">
                          <td className="py-2 break-all">
                            <a className="text-sky-600 hover:underline" href={r.url} target="_blank" rel="noreferrer">{r.url}</a>
                          </td>
                          <td className="py-2 text-xs text-slate-600">{r.matchedRule ?? '—'}</td>
                          <td className={`py-2 font-medium ${r.isBlocked ? 'text-red-600' : 'text-green-600'}`}>{r.isBlocked ? 'Blocked' : 'Allowed'}</td>
                          <td className="py-2 text-xs text-slate-500">{formatDate(new Date(r.discoveredAt))}</td>
                          <td className="py-2 text-sm text-slate-600">{r.notes ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="text-xs text-slate-500">
                Tip: If a page should be accessible but is blocked by robots.txt, remove or adjust the rule and re-submit sitemap.
              </div>
            </div>
          )}

          {activeTab === 'noindex' && (
            <div className="space-y-4">
              {filteredNoindex.length === 0 ? (
                <div className="text-sm text-slate-500">No pages with noindex detected in the sample.</div>
              ) : (
                <div className="space-y-2">
                  {filteredNoindex.map((n) => (
                    <div key={n.url} className="p-3 border rounded-md flex items-start justify-between">
                      <div>
                        <a className="text-sky-600 hover:underline break-all" href={n.url} target="_blank" rel="noreferrer">{n.url}</a>
                        <div className="text-xs text-slate-500 mt-1">Source: <span className="font-medium">{n.directiveSource}</span></div>
                        {n.reason && <div className="text-xs text-slate-500 mt-1">Reason: {n.reason}</div>}
                      </div>
                      <div className="text-xs text-slate-400">{formatDate(new Date(n.discoveredAt))}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="text-xs text-slate-500">Recommendation: keep noindex only for pages you do not want in search results (e.g., admin, private, staging).</div>
            </div>
          )}

          {activeTab === 'conflicts' && (
            <div className="space-y-4">
              {filteredConflicts.length === 0 ? (
                <div className="text-sm text-slate-500">No conflicts detected in this sample.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-500">
                        <th className="pb-2">URL</th>
                        <th className="pb-2">Robots</th>
                        <th className="pb-2">Meta</th>
                        <th className="pb-2">Canonical</th>
                        <th className="pb-2">Detected</th>
                        <th className="pb-2">Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredConflicts.map((c) => (
                        <tr key={c.url} className="border-t">
                          <td className="py-2 break-all">
                            <a className="text-sky-600 hover:underline" href={c.url} target="_blank" rel="noreferrer">{c.url}</a>
                          </td>
                          <td className="py-2 text-xs text-slate-600">{c.robotsDirective ?? '—'}</td>
                          <td className="py-2 text-xs text-slate-600">{c.metaRobots ?? '—'}</td>
                          <td className="py-2 text-xs text-slate-600">{c.canonical ?? '—'}</td>
                          <td className="py-2 text-xs text-slate-500">{formatDate(new Date(c.discoveredAt))}</td>
                          <td className="py-2 text-sm text-slate-600">{c.note ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="text-xs text-slate-500">
                Quick guidance: Resolve conflicts by deciding canonicalization vs indexing behavior: canonical should point to the preferred page and meta robots/robots.txt should align with indexing goals.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Guidance */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h3 className="text-sm font-semibold text-slate-800 mb-2">Indexation best practices</h3>
        <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
          <li>Use robots.txt only to block crawlers from non-public areas (admin, staging). Do not block resources needed for page rendering.</li>
          <li>Use <code>noindex</code> only when you explicitly do not want a page in search results (privacy, drafts).</li>
          <li>Avoid contradictory signals: if a page is in sitemap and should be indexed, ensure it is not blocked or set to noindex.</li>
          <li>Prefer canonical + 301 redirects to solve duplicates rather than using noindex in many cases.</li>
          <li>Regularly resubmit sitemap and check Search Console / Yandex Webmaster for coverage reports.</li>
        </ul>
      </div>

    </div>
  );
}
