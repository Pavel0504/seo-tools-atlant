// src/pages/modules/SchemaMonitoringPage.tsx
import React, { useMemo, useState } from 'react';
import { Database, Code, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import type { SchemaMarkup } from '../../types';
import { formatDate, getRelativeTime } from '../../types';

const EXAMPLE_MARKUP: Record<string, string> = {
  product: `{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": "Manual Farm 80 days KING",
  "image": "https://atlantpro24.ru/images/product-123.jpg",
  "description": "High quality product X with warranty",
  "sku": "KING-123",
  "brand": {
    "@type": "Brand",
    "name": "AtlantPro"
  },
  "offers": {
    "@type": "Offer",
    "url": "https://atlantpro24.ru/product/123",
    "priceCurrency": "RUB",
    "price": "1990",
    "availability": "https://schema.org/InStock"
  }
}`,
  article: `{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "How to optimize your site structure",
  "author": { "@type": "Person", "name": "Ivan Ivanov" },
  "datePublished": "2025-12-10",
  "image": "https://atlantpro24.ru/blog/cover.jpg",
  "publisher": { "@type": "Organization", "name": "AtlantPro", "logo": { "@type": "ImageObject", "url": "https://atlantpro24.ru/logo.png" } }
}`,
  faq: `{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How long is delivery?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Delivery usually takes 3-7 business days."
      }
    },
    {
      "@type": "Question",
      "name": "What is the return policy?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "You can return items within 30 days."
      }
    }
  ]
}`,
  organization: `{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "AtlantPro",
  "url": "https://atlantpro24.ru",
  "logo": "https://atlantpro24.ru/logo.png",
  "contactPoint": [{ "@type": "ContactPoint", "telephone": "+7 (495) 000-00-00", "contactType": "customer service" }]
}`,
  breadcrumb: `{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://atlantpro24.ru/" },
    { "@type": "ListItem", "position": 2, "name": "Catalog", "item": "https://atlantpro24.ru/catalog" },
    { "@type": "ListItem", "position": 3, "name": "Product", "item": "https://atlantpro24.ru/product/123" }
  ]
}`,
  other: `{
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": "Page title",
  "url": "https://atlantpro24.ru/example"
}`,
};

export default function SchemaMonitoringPage(): JSX.Element {
  // Inline mock data (front-end only)
  const mockData: SchemaMarkup[] = [
    {
      id: 's-1',
      url: 'https://atlantpro24.ru/product/123',
      scanId: 'scan-101',
      schemaType: 'product',
      isValid: true,
      markup: EXAMPLE_MARKUP.product,
      errors: [],
      warnings: [],
    },
    {
      id: 's-2',
      url: 'https://atlantpro24.ru/blog/post-55',
      scanId: 'scan-101',
      schemaType: 'article',
      isValid: false,
      markup: EXAMPLE_MARKUP.article,
      errors: ['Missing author.email', 'datePublished format not ISO (recommended ISO 8601)'],
      warnings: [],
    },
    {
      id: 's-3',
      url: 'https://atlantpro24.ru/faq/shipping',
      scanId: 'scan-101',
      schemaType: 'faq',
      isValid: true,
      markup: EXAMPLE_MARKUP.faq,
      errors: [],
      warnings: [],
    },
    {
      id: 's-4',
      url: 'https://atlantpro24.ru/',
      scanId: 'scan-101',
      schemaType: 'organization',
      isValid: true,
      markup: EXAMPLE_MARKUP.organization,
      errors: [],
      warnings: ['logo recommended size >= 112x112'],
    },
    {
      id: 's-5',
      url: 'https://atlantpro24.ru/catalog',
      scanId: 'scan-101',
      schemaType: 'breadcrumb',
      isValid: false,
      markup: EXAMPLE_MARKUP.breadcrumb,
      errors: ['Positions not contiguous: found 1,3 (missing 2)'],
      warnings: [],
    },
    {
      id: 's-6',
      url: 'https://atlantpro24.ru/info/page-7',
      scanId: 'scan-101',
      schemaType: 'other',
      isValid: true,
      markup: EXAMPLE_MARKUP.other,
      errors: [],
      warnings: [],
    },
  ];

  const schemaTypes = useMemo(() => {
    const types = Array.from(new Set(mockData.map((m) => m.schemaType)));
    return types.sort();
  }, [mockData]);

  const [activeType, setActiveType] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (activeType === 'all') return mockData;
    return mockData.filter((m) => m.schemaType === activeType);
  }, [mockData, activeType]);

  const stats = useMemo(() => {
    const total = mockData.length;
    const valid = mockData.filter((m) => m.isValid).length;
    const invalid = total - valid;
    const byType: Record<string, { total: number; valid: number; invalid: number }> = {};
    mockData.forEach((m) => {
      if (!byType[m.schemaType]) byType[m.schemaType] = { total: 0, valid: 0, invalid: 0 };
      byType[m.schemaType].total += 1;
      if (m.isValid) byType[m.schemaType].valid += 1;
      else byType[m.schemaType].invalid += 1;
    });
    return { total, valid, invalid, byType };
  }, [mockData]);

  function prettyTypeLabel(t: string) {
    if (t === 'product') return 'Product';
    if (t === 'article') return 'Article';
    if (t === 'faq') return 'FAQ';
    if (t === 'organization') return 'Organization';
    if (t === 'breadcrumb') return 'BreadcrumbList';
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-red-100 p-3 rounded-xl">
          <Database className="w-6 h-6 text-red-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Schema.org Monitoring</h1>
          <p className="text-sm text-slate-600">Track schema markup by page type — Product, Article, FAQ, Organization, BreadcrumbList and others</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl shadow">
          <div className="text-xs text-slate-500">Total pages scanned</div>
          <div className="text-2xl font-semibold text-slate-900">{stats.total}</div>
          <div className="mt-2 text-xs text-slate-500">Valid: <span className="font-medium text-green-600">{stats.valid}</span> • Invalid: <span className="font-medium text-red-600">{stats.invalid}</span></div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <div className="text-xs text-slate-500">Types detected</div>
          <div className="text-2xl font-semibold text-slate-900">{schemaTypes.length}</div>
          <div className="mt-2 text-xs text-slate-500">{schemaTypes.map(prettyTypeLabel).join(', ')}</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <div className="text-xs text-slate-500">Health (schema validation)</div>
          <div className="text-2xl font-semibold text-slate-900">{Math.round((stats.valid / Math.max(1, stats.total)) * 100)}%</div>
          <div className="mt-2 text-xs text-slate-500">Higher is better — focus on reducing errors</div>
        </div>
      </div>

      {/* Filters / type tabs */}
      <div className="bg-white rounded-xl shadow p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2 overflow-auto">
            <button
              onClick={() => setActiveType('all')}
              className={`px-3 py-1 rounded-md text-sm ${activeType === 'all' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              All ({stats.total})
            </button>

            {schemaTypes.map((t) => (
              <button
                key={t}
                onClick={() => setActiveType(t)}
                className={`px-3 py-1 rounded-md text-sm ${activeType === t ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {prettyTypeLabel(t)} ({stats.byType[t]?.total ?? 0})
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-500">Updated {getRelativeTime(new Date())}</div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-2">URL</th>
                <th className="pb-2">Type</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Errors / Warnings</th>
                <th className="pb-2">Last seen</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <React.Fragment key={row.id}>
                  <tr className="border-t">
                    <td className="py-2 break-all">
                      <a className="text-sky-600 hover:underline" href={row.url} target="_blank" rel="noreferrer">{row.url}</a>
                    </td>
                    <td className="py-2">{prettyTypeLabel(row.schemaType)}</td>
                    <td className="py-2">
                      {row.isValid ? (
                        <div className="flex items-center gap-2 text-green-600"><CheckCircle className="w-4 h-4" /> Valid</div>
                      ) : (
                        <div className="flex items-center gap-2 text-red-600"><XCircle className="w-4 h-4" /> Invalid</div>
                      )}
                    </td>
                    <td className="py-2">
                      <div className="text-xs">
                        {row.errors?.length ? <span className="text-red-600 font-medium">{row.errors.length} error(s)</span> : <span className="text-green-600">0 errors</span>}
                        {row.warnings?.length ? <span className="ml-2 text-amber-600">{row.warnings.length} warning(s)</span> : null}
                      </div>
                    </td>
                    <td className="py-2 text-xs text-slate-500">{row.markup ? 'sample' : 'not found'}</td>
                    <td className="py-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setExpandedId(expandedId === row.id ? null : row.id)}
                          className="text-xs text-blue-600 hover:underline"
                        >
                          {expandedId === row.id ? 'Hide' : 'Show'}
                        </button>
                        <button
                          onClick={() => {
                            // quick copy example to clipboard (frontend only; placeholder)
                            if (typeof navigator !== 'undefined' && navigator.clipboard) {
                              navigator.clipboard.writeText(row.markup || '').catch(() => {});
                            }
                          }}
                          className="text-xs text-slate-500 hover:text-slate-700"
                          title="Copy markup"
                        >
                          <Code className="w-4 h-4 inline-block" />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {expandedId === row.id && (
                    <tr>
                      <td colSpan={6} className="bg-slate-50 p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <div className="text-xs text-slate-500 mb-2">Detected markup (JSON-LD)</div>
                            <pre className="text-xs bg-black/5 rounded p-3 overflow-auto" style={{ maxHeight: 240 }}>
                              <code>{row.markup}</code>
                            </pre>
                          </div>

                          <div>
                            <div className="text-xs text-slate-500 mb-2">Issues & suggestions</div>

                            <div className="space-y-2">
                              {row.errors && row.errors.length > 0 ? (
                                row.errors.map((e, i) => (
                                  <div key={i} className="flex items-start gap-2 bg-red-50 border border-red-100 rounded p-2">
                                    <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5" />
                                    <div className="text-sm text-red-800">{e}</div>
                                  </div>
                                ))
                              ) : (
                                <div className="text-sm text-green-700 bg-green-50 p-2 rounded">No errors detected</div>
                              )}

                              {row.warnings && row.warnings.length > 0 && (
                                <div className="mt-2">
                                  <div className="text-xs text-slate-500 mb-1">Warnings</div>
                                  {row.warnings.map((w, i) => (
                                    <div key={i} className="text-sm text-amber-800 bg-amber-50 p-2 rounded mb-1">{w}</div>
                                  ))}
                                </div>
                              )}

                              <div className="mt-3">
                                <div className="text-xs text-slate-500 mb-1">Quick fixes</div>
                                <ul className="list-disc list-inside text-sm text-slate-600">
                                  {/* Provide generic fixes based on errors */}
                                  {row.errors?.length ? (
                                    <>
                                      <li>Fix missing required properties (e.g. provide <code>author</code>, <code>datePublished</code>).</li>
                                      <li>Ensure URLs are absolute and use https where possible.</li>
                                      <li>Validate date formats to ISO 8601 (YYYY-MM-DD or full timestamp).</li>
                                    </>
                                  ) : (
                                    <li>Markup looks good. Consider adding more detailed properties (rating, offers) where applicable.</li>
                                  )}
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Examples & Guidance */}
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Schema examples & best practices</h2>
            <div className="text-xs text-slate-500">Small, copy-pasteable JSON-LD snippets for common page types</div>
          </div>
          <div className="text-xs text-slate-500">Edit snippets in this file to change examples</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(EXAMPLE_MARKUP).map(([key, example]) => (
            <div key={key} className="p-3 border rounded bg-white">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-slate-700">{prettyTypeLabel(key)}</div>
                <div className="text-xs text-slate-500">{key === 'other' ? 'Generic' : 'Example'}</div>
              </div>
              <pre className="text-xs bg-black/5 rounded p-2 overflow-auto" style={{ maxHeight: 160 }}>
                <code>{example}</code>
              </pre>
              <div className="mt-2 text-xs text-slate-500">Tip: test JSON-LD in Search Console / Rich Results Test before deploying.</div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
