// src/pages/modules/XmlSitemapPage.tsx
import React, { useMemo, useState } from 'react';
import { Map, AlertTriangle, Link as LinkIcon, FileText } from 'lucide-react';
import { formatDate, getRelativeTime } from '../../types';

type SitemapEntry = {
  loc: string;
  lastmod?: string;
  priority?: number;
  changefreq?: string;
  statusCode?: number | null; // http status if checked
  errorMessage?: string | null;
};

export default function XmlSitemapPage(): JSX.Element {
  // -------------------------
  // Inline mock data (front-end only)
  // -------------------------
  const sitemapEntries: SitemapEntry[] = [
    { loc: 'https://atlantpro24.ru/', lastmod: '2025-12-20', priority: 1.0, changefreq: 'daily', statusCode: 200 },
    { loc: 'https://atlantpro24.ru/catalog', lastmod: '2025-12-22', priority: 0.8, changefreq: 'daily', statusCode: 200 },
    { loc: 'https://atlantpro24.ru/product/123', lastmod: '2025-12-18', priority: 0.7, changefreq: 'weekly', statusCode: 200 },
    { loc: 'https://atlantpro24.ru/product/404-example', lastmod: '2025-12-10', priority: 0.6, changefreq: 'monthly', statusCode: 404, errorMessage: 'Not Found' },
    { loc: 'https://atlantpro24.ru/old-page', lastmod: '2024-10-01', priority: 0.4, changefreq: 'yearly', statusCode: 410, errorMessage: 'Gone' },
    { loc: 'https://atlantpro24.ru/internal-error', lastmod: '2025-12-01', priority: 0.3, changefreq: 'monthly', statusCode: 500, errorMessage: 'Internal Server Error' },
    // pages that are in sitemap but contain noindex meta on page (we mark status 200 but flagged)
    { loc: 'https://atlantpro24.ru/privacy', lastmod: '2025-11-01', priority: 0.2, changefreq: 'yearly', statusCode: 200 },
    { loc: 'https://atlantpro24.ru/terms', lastmod: '2025-11-01', priority: 0.2, changefreq: 'yearly', statusCode: 200 },
  ];

  // pages that exist on site but are missing from sitemap (important pages)
  const missingImportantPages = [
    { url: 'https://atlantpro24.ru/contact', reason: 'Important contact page not included in sitemap' },
    { url: 'https://atlantpro24.ru/categories/featured', reason: 'Category listing for featured products missing' },
    { url: 'https://atlantpro24.ru/blog', reason: 'Blog index not present in sitemap' },
  ];

  // pages that are in sitemap but have meta noindex (flagged)
  const noindexInSitemap = [
    { url: 'https://atlantpro24.ru/privacy', detectedAt: '2025-12-24T09:00:00Z', note: 'meta name="robots" content="noindex" found' },
    // assume terms is fine but privacy flagged
  ];

  // -------------------------
  // Derived stats
  // -------------------------
  const sitemapTotal = sitemapEntries.length;
  const sitemapErrors = sitemapEntries.filter((e) => e.statusCode && e.statusCode >= 400).length;
  const sitemap4xx = sitemapEntries.filter((e) => e.statusCode && e.statusCode >= 400 && e.statusCode < 500).length;
  const sitemap5xx = sitemapEntries.filter((e) => e.statusCode && e.statusCode >= 500).length;
  const noindexCount = noindexInSitemap.length;
  const missingCount = missingImportantPages.length;

  // Tab state: Errors / Noindex / Missing
  type Tab = 'errors' | 'noindex' | 'missing';
  const [activeTab, setActiveTab] = useState<Tab>('errors');

  // Filtering / sorting placeholders (simple front-end only)
  const [search, setSearch] = useState('');

  const filteredErrors = useMemo(() => {
    return sitemapEntries
      .filter((e) => e.statusCode && e.statusCode >= 400)
      .filter((e) => (search ? e.loc.includes(search) : true));
  }, [sitemapEntries, search]);

  const filteredNoindex = useMemo(() => {
    return noindexInSitemap.filter((n) => (search ? n.url.includes(search) : true));
  }, [noindexInSitemap, search]);

  const filteredMissing = useMemo(() => {
    return missingImportantPages.filter((m) => (search ? m.url.includes(search) : true));
  }, [missingImportantPages, search]);

  // tiny helpers
  const severityBadge = (status?: number | null) => {
    if (!status) return <span className="text-xs text-slate-500">unknown</span>;
    if (status >= 500) return <span className="text-xs font-medium text-red-600">5xx</span>;
    if (status >= 400) return <span className="text-xs font-medium text-orange-600">4xx</span>;
    return <span className="text-xs font-medium text-green-600">OK</span>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-lime-100 p-3 rounded-xl">
          <Map className="w-6 h-6 text-lime-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">XML Sitemap Issues</h1>
          <p className="text-sm text-slate-600">Sitemap errors, pages flagged as noindex inside sitemap and missing important pages</p>
        </div>
      </div>

      {/* Top summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow">
          <div className="text-xs text-slate-500">Sitemap URLs</div>
          <div className="text-2xl font-semibold text-slate-900">{sitemapTotal}</div>
          <div className="text-xs text-slate-500 mt-2">Last crawled: {getRelativeTime(new Date())}</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <div className="text-xs text-slate-500">Total errors</div>
          <div className="text-2xl font-semibold text-slate-900">{sitemapErrors}</div>
          <div className="text-xs text-slate-500 mt-2">4xx: {sitemap4xx} • 5xx: {sitemap5xx}</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <div className="text-xs text-slate-500">Noindex in sitemap</div>
          <div className="text-2xl font-semibold text-slate-900">{noindexCount}</div>
          <div className="text-xs text-slate-500 mt-2">Pages that declare noindex but are present in sitemap</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <div className="text-xs text-slate-500">Missing important pages</div>
          <div className="text-2xl font-semibold text-slate-900">{missingCount}</div>
          <div className="text-xs text-slate-500 mt-2">Critical pages not included in sitemap</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('errors')}
              className={`px-3 py-2 rounded-md text-sm ${activeTab === 'errors' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <span>Errors ({sitemapErrors})</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('noindex')}
              className={`px-3 py-2 rounded-md text-sm ${activeTab === 'noindex' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                <span>Noindex in Sitemap ({noindexCount})</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('missing')}
              className={`px-3 py-2 rounded-md text-sm ${activeTab === 'missing' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <div className="flex items-center gap-2">
                <LinkIcon className="w-4 h-4 text-emerald-500" />
                <span>Missing Pages ({missingCount})</span>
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

        {/* tab content */}
        <div>
          {activeTab === 'errors' && (
            <div className="space-y-4">
              {filteredErrors.length === 0 ? (
                <div className="text-sm text-slate-500">No sitemap HTTP errors found in the current sample.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-500">
                        <th className="pb-2">URL</th>
                        <th className="pb-2">Last Modified</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2">Error</th>
                        <th className="pb-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredErrors.map((e) => (
                        <tr key={e.loc} className="border-t">
                          <td className="py-2 break-all">
                            <a className="text-sky-600 hover:underline" href={e.loc} target="_blank" rel="noreferrer">{e.loc}</a>
                          </td>
                          <td className="py-2 text-xs text-slate-500">{e.lastmod ?? '—'}</td>
                          <td className="py-2">{severityBadge(e.statusCode ?? null)}</td>
                          <td className="py-2 text-sm text-red-600">{e.errorMessage ?? (e.statusCode ? `HTTP ${e.statusCode}` : 'Unknown')}</td>
                          <td className="py-2">
                            <div className="flex items-center gap-2">
                              <button
                                className="text-xs text-blue-600 hover:underline"
                                onClick={() => {
                                  // front-end only: open inspector (no-op)
                                }}
                              >
                                Inspect
                              </button>
                              <a className="text-xs text-slate-500 hover:text-slate-700" href={e.loc} target="_blank" rel="noreferrer">Open</a>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="text-xs text-slate-500">
                Tip: 4xx errors usually mean the URL should be removed from sitemap or redirected (301) to a valid page. 5xx errors indicate server issues that need fixing on the host.
              </div>
            </div>
          )}

          {activeTab === 'noindex' && (
            <div className="space-y-4">
              {filteredNoindex.length === 0 ? (
                <div className="text-sm text-slate-500">No pages with meta noindex were found in the sitemap sample.</div>
              ) : (
                <div>
                  <div className="mb-2 text-sm text-slate-600">Pages that are present in sitemap but contain a noindex directive — remove them from sitemap or remove the noindex if they must be indexed.</div>
                  <ul className="space-y-2">
                    {filteredNoindex.map((n) => (
                      <li key={n.url} className="p-3 border rounded-md flex items-start justify-between">
                        <div>
                          <a className="text-sky-600 hover:underline" href={n.url} target="_blank" rel="noreferrer">{n.url}</a>
                          <div className="text-xs text-slate-500 mt-1">{n.note}</div>
                        </div>
                        <div className="text-xs text-slate-400">{formatDate(new Date(n.detectedAt))}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="text-xs text-slate-500">Recommendation: Keep sitemap and robots/meta directives consistent. Sitemaps should list only pages you want indexed.</div>
            </div>
          )}

          {activeTab === 'missing' && (
            <div className="space-y-4">
              {filteredMissing.length === 0 ? (
                <div className="text-sm text-slate-500">No missing important pages in the current checklist.</div>
              ) : (
                <div>
                  <div className="mb-2 text-sm text-slate-600">Important pages that are not present in sitemap — add them to sitemap.xml so crawlers discover them reliably.</div>
                  <ul className="space-y-2">
                    {filteredMissing.map((m) => (
                      <li key={m.url} className="p-3 border rounded-md flex items-start justify-between">
                        <div>
                          <a className="text-sky-600 hover:underline" href={m.url} target="_blank" rel="noreferrer">{m.url}</a>
                          <div className="text-xs text-slate-500 mt-1">{m.reason}</div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <button
                            className="text-xs text-blue-600 hover:underline"
                            onClick={() => {
                              // no-op in mock
                            }}
                          >
                            Add to sitemap
                          </button>
                          <button
                            className="text-xs text-slate-500 hover:text-slate-700"
                            onClick={() => {
                              // no-op: suggest checking robots / canonical
                            }}
                          >
                            Check robots/meta
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="text-xs text-slate-500">
                Quick fixes: add missing pages to your sitemap generator (CMS or sitemap.xml), ensure sitemap is declared in robots.txt and submitted to Search Console / Yandex Webmaster.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Additional guidance */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h3 className="text-sm font-semibold text-slate-800 mb-2">Sitemap checks & best practices</h3>
        <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
          <li>Only include canonical, indexable pages in sitemap.xml.</li>
          <li>Remove 4xx pages (or redirect them) and re-generate sitemap.</li>
          <li>Fix server-side 5xx errors to restore crawlability.</li>
          <li>Do not include pages with <code>noindex</code> in sitemap.</li>
          <li>Submit sitemap in Google Search Console and Yandex.Webmaster after updates.</li>
        </ul>
      </div>

    </div>
  );
}
