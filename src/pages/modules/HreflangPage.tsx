import { useState } from 'react';
import { Globe, AlertTriangle, Link2, ExternalLink, Languages, CheckCircle, MapPin } from 'lucide-react';
import { Card, Tabs, Tab, Badge, StatCard, EmptyState } from '../../components/ui';
import { getRelativeTime, truncateUrl } from '../../types';

interface HreflangIssue {
  id: string;
  url: string;
  issueType: 'incorrect' | 'missing-return' | 'invalid-code' | 'self-reference' | 'conflicting';
  hreflangTag: string;
  targetUrl?: string;
  languageCode?: string;
  countryCode?: string;
  missingReturnLink?: string;
  conflictingTags?: string[];
  errorMessage: string;
  discoveredAt: Date;
  severity: 'critical' | 'warning' | 'info';
}

const testIssues: HreflangIssue[] = [
  {
    id: '1',
    url: 'https://atlantpro24.ru/products',
    issueType: 'missing-return',
    hreflangTag: '<link rel="alternate" hreflang="en" href="https://atlantpro24.com/products" />',
    targetUrl: 'https://atlantpro24.com/products',
    languageCode: 'en',
    missingReturnLink: 'https://atlantpro24.ru/products',
    errorMessage: 'Target page does not have a return hreflang link back to this page',
    discoveredAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '2',
    url: 'https://atlantpro24.ru/about',
    issueType: 'invalid-code',
    hreflangTag: '<link rel="alternate" hreflang="eng" href="https://atlantpro24.com/about" />',
    languageCode: 'eng',
    errorMessage: 'Invalid language code "eng". Should be ISO 639-1 code like "en"',
    discoveredAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '3',
    url: 'https://atlantpro24.ru/blog',
    issueType: 'incorrect',
    hreflangTag: '<link rel="alternate" hreflang="en-UK" href="https://atlantpro24.com/blog" />',
    languageCode: 'en',
    countryCode: 'UK',
    errorMessage: 'Invalid country code "UK". Should be ISO 3166-1 Alpha-2 like "GB" for United Kingdom',
    discoveredAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '4',
    url: 'https://atlantpro24.ru/contact',
    issueType: 'missing-return',
    hreflangTag: '<link rel="alternate" hreflang="de" href="https://atlantpro24.de/contact" />',
    targetUrl: 'https://atlantpro24.de/contact',
    languageCode: 'de',
    missingReturnLink: 'https://atlantpro24.ru/contact',
    errorMessage: 'German version does not link back to Russian version',
    discoveredAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '5',
    url: 'https://atlantpro24.ru/services',
    issueType: 'self-reference',
    hreflangTag: '<link rel="alternate" hreflang="ru" href="https://atlantpro24.ru/services" />',
    languageCode: 'ru',
    errorMessage: 'Missing self-referential hreflang tag. Each page should reference itself with x-default or its language code',
    discoveredAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '6',
    url: 'https://atlantpro24.ru/products/washing-machines',
    issueType: 'conflicting',
    hreflangTag: '<link rel="alternate" hreflang="en" href="https://atlantpro24.com/products/washers" />',
    targetUrl: 'https://atlantpro24.com/products/washers',
    languageCode: 'en',
    conflictingTags: [
      'https://atlantpro24.com/products/washing-machines',
      'https://atlantpro24.com/products/washers'
    ],
    errorMessage: 'Multiple pages claim to be the "en" version for this content',
    discoveredAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '7',
    url: 'https://atlantpro24.ru/faq',
    issueType: 'invalid-code',
    hreflangTag: '<link rel="alternate" hreflang="en_US" href="https://atlantpro24.com/faq" />',
    languageCode: 'en_US',
    errorMessage: 'Invalid format "en_US". Use hyphen instead of underscore: "en-US"',
    discoveredAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '8',
    url: 'https://atlantpro24.ru/delivery',
    issueType: 'missing-return',
    hreflangTag: '<link rel="alternate" hreflang="es" href="https://atlantpro24.es/delivery" />',
    targetUrl: 'https://atlantpro24.es/delivery',
    languageCode: 'es',
    missingReturnLink: 'https://atlantpro24.ru/delivery',
    errorMessage: 'Spanish version does not have reciprocal link back',
    discoveredAt: new Date(Date.now() - 10 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '9',
    url: 'https://atlantpro24.ru/warranty',
    issueType: 'incorrect',
    hreflangTag: '<link rel="alternate" hreflang="zh-CN" href="https://atlantpro24.cn/warranty-cn" />',
    languageCode: 'zh',
    countryCode: 'CN',
    errorMessage: 'Target URL returns 404 error',
    discoveredAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '10',
    url: 'https://atlantpro24.ru/reviews',
    issueType: 'conflicting',
    hreflangTag: '<link rel="alternate" hreflang="x-default" href="https://atlantpro24.com/reviews" />',
    targetUrl: 'https://atlantpro24.com/reviews',
    conflictingTags: [
      'https://atlantpro24.com/reviews',
      'https://atlantpro24.ru/reviews'
    ],
    errorMessage: 'Multiple pages specify themselves as x-default',
    discoveredAt: new Date(Date.now() - 7 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '11',
    url: 'https://atlantpro24.ru/brands',
    issueType: 'invalid-code',
    hreflangTag: '<link rel="alternate" hreflang="fr-france" href="https://atlantpro24.fr/brands" />',
    languageCode: 'fr',
    countryCode: 'france',
    errorMessage: 'Country code "france" is invalid. Use ISO 3166-1 Alpha-2 code "FR"',
    discoveredAt: new Date(Date.now() - 9 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '12',
    url: 'https://atlantpro24.ru/support',
    issueType: 'missing-return',
    hreflangTag: '<link rel="alternate" hreflang="it" href="https://atlantpro24.it/support" />',
    targetUrl: 'https://atlantpro24.it/support',
    languageCode: 'it',
    missingReturnLink: 'https://atlantpro24.ru/support',
    errorMessage: 'Italian version missing reciprocal hreflang link',
    discoveredAt: new Date(Date.now() - 11 * 60 * 60 * 1000),
    severity: 'critical'
  }
];

const stats = {
  total: 12,
  critical: 9,
  warnings: 3,
  missingReturn: 5,
  invalidCodes: 4,
  conflicting: 2,
  incorrect: 1
};

type TabType = 'all' | 'missing-return' | 'invalid-codes' | 'conflicting';

export default function HreflangPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIssue, setExpandedIssue] = useState<string | null>(null);

  const filteredIssues = testIssues.filter((issue) => {
    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'missing-return' && issue.issueType === 'missing-return') ||
      (activeTab === 'invalid-codes' && issue.issueType === 'invalid-code') ||
      (activeTab === 'conflicting' && issue.issueType === 'conflicting');

    const matchesSearch =
      !searchQuery ||
      issue.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.languageCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.errorMessage.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const tabs: Tab[] = [
    { id: 'all', label: 'All Issues', count: stats.total },
    { id: 'missing-return', label: 'Missing Return Links', count: stats.missingReturn },
    { id: 'invalid-codes', label: 'Invalid Codes', count: stats.invalidCodes },
    { id: 'conflicting', label: 'Conflicting Tags', count: stats.conflicting }
  ];

  const getIssueIcon = (issueType: string) => {
    switch (issueType) {
      case 'missing-return':
        return Link2;
      case 'invalid-code':
        return AlertTriangle;
      case 'conflicting':
        return Languages;
      default:
        return Globe;
    }
  };

  const getIssueTypeLabel = (issueType: string) => {
    switch (issueType) {
      case 'missing-return':
        return 'Missing Return Link';
      case 'invalid-code':
        return 'Invalid Language/Country Code';
      case 'conflicting':
        return 'Conflicting Hreflang Tags';
      case 'self-reference':
        return 'Missing Self-Reference';
      case 'incorrect':
        return 'Incorrect Implementation';
      default:
        return 'Hreflang Issue';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-emerald-100 p-3 rounded-xl">
          <Globe className="w-6 h-6 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hreflang Issues</h1>
          <p className="text-sm text-slate-600">Check international targeting implementation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Missing Return Links"
          value={stats.missingReturn}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={Link2}
        />
        <StatCard
          label="Invalid Codes"
          value={stats.invalidCodes}
          color="text-orange-600"
          bgColor="bg-orange-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Conflicting Tags"
          value={stats.conflicting}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          icon={Languages}
        />
        <StatCard
          label="Total Issues"
          value={stats.total}
          color="text-slate-600"
          bgColor="bg-slate-100"
          icon={Globe}
        />
      </div>

      <Card>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={(id) => setActiveTab(id as TabType)}>
          <div className="space-y-4">
            <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-4 py-3">
              <Globe className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by URL, language code or error..."
                className="flex-1 bg-transparent outline-none text-sm text-slate-900 placeholder-slate-500"
              />
            </div>

            {filteredIssues.length === 0 ? (
              <EmptyState
                icon={Globe}
                title="No hreflang issues found"
                description="All your international targeting tags are properly implemented."
              />
            ) : (
              <div className="space-y-4">
                {filteredIssues.map((issue) => {
                  const IssueIcon = getIssueIcon(issue.issueType);
                  const isExpanded = expandedIssue === issue.id;

                  return (
                    <Card
                      key={issue.id}
                      className="transition-all hover:shadow-md cursor-pointer"
                      hover
                      onClick={() => setExpandedIssue(isExpanded ? null : issue.id)}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <Badge severity={issue.severity} />
                              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-700">
                                <IssueIcon className="w-3.5 h-3.5" />
                                <span className="text-xs font-medium">{getIssueTypeLabel(issue.issueType)}</span>
                              </div>
                              {issue.languageCode && (
                                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-100 text-blue-700">
                                  <MapPin className="w-3.5 h-3.5" />
                                  <span className="text-xs font-medium uppercase">
                                    {issue.languageCode}{issue.countryCode ? `-${issue.countryCode}` : ''}
                                  </span>
                                </div>
                              )}
                              <span className="text-xs text-slate-500">{getRelativeTime(issue.discoveredAt)}</span>
                            </div>

                            <a
                              href={issue.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 mb-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <span className="truncate max-w-2xl">{truncateUrl(issue.url, 100)}</span>
                              <ExternalLink className="w-3 h-3 flex-shrink-0" />
                            </a>

                            <div className="flex items-start gap-2 mb-2">
                              <AlertTriangle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                              <p className="text-sm text-slate-700">{issue.errorMessage}</p>
                            </div>

                            {issue.targetUrl && (
                              <div className="flex items-center gap-2 text-xs text-slate-600">
                                <span>Target URL:</span>
                                <a
                                  href={issue.targetUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {truncateUrl(issue.targetUrl, 80)}
                                </a>
                              </div>
                            )}

                            {issue.missingReturnLink && (
                              <div className="bg-red-50 border border-red-200 rounded px-3 py-2 mt-2">
                                <p className="text-xs font-medium text-red-900 mb-1">Missing return link from:</p>
                                <p className="text-xs text-red-800 font-mono">{issue.missingReturnLink}</p>
                              </div>
                            )}

                            {issue.conflictingTags && issue.conflictingTags.length > 0 && (
                              <div className="bg-yellow-50 border border-yellow-200 rounded px-3 py-2 mt-2">
                                <p className="text-xs font-medium text-yellow-900 mb-1">Conflicting URLs:</p>
                                <ul className="text-xs text-yellow-800 space-y-1">
                                  {issue.conflictingTags.map((url, idx) => (
                                    <li key={idx} className="font-mono">• {url}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>

                          <button
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedIssue(isExpanded ? null : issue.id);
                            }}
                          >
                            {isExpanded ? 'Hide Code' : 'View Code'}
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="pt-4 border-t border-slate-200">
                            <h4 className="text-sm font-semibold text-slate-900 mb-3">Hreflang Tag:</h4>
                            <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                              <pre className="text-xs text-green-400 font-mono">
                                <code>{issue.hreflangTag}</code>
                              </pre>
                            </div>
                          </div>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </Tabs>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Language Codes</h2>
          </div>
          <div className="space-y-2 text-sm">
            <p className="text-slate-700 mb-3">Use ISO 639-1 two-letter codes:</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">en (English)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">ru (Russian)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">de (German)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">fr (French)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">es (Spanish)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">zh (Chinese)</span>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Country Codes</h2>
          </div>
          <div className="space-y-2 text-sm">
            <p className="text-slate-700 mb-3">Use ISO 3166-1 Alpha-2 codes:</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">US (United States)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">GB (United Kingdom)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">DE (Germany)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">FR (France)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">ES (Spain)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-slate-700">CN (China)</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-bold text-slate-900 mb-4">Hreflang Implementation Best Practices</h2>
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Link2 className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-red-900 mb-2">Missing Return Links (Critical)</h3>
                <div className="text-sm text-red-800 space-y-2">
                  <p>
                    Hreflang tags must be bidirectional. If page A links to page B with hreflang, page B must link back to page A.
                    Without reciprocal links, search engines may ignore the hreflang annotations entirely.
                  </p>
                  <div className="mt-2 p-3 bg-red-100 rounded">
                    <p className="font-semibold mb-1">Example:</p>
                    <p className="text-xs font-mono">Page RU: &lt;link rel="alternate" hreflang="en" href="example.com/en" /&gt;</p>
                    <p className="text-xs font-mono mt-1">Page EN: &lt;link rel="alternate" hreflang="ru" href="example.ru" /&gt;</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-orange-900 mb-2">Invalid Language/Country Codes</h3>
                <div className="text-sm text-orange-800 space-y-2">
                  <p>Use proper ISO codes for language and country:</p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li><strong>Language:</strong> ISO 639-1 (2 letters) - "en", "ru", "de"</li>
                    <li><strong>Country:</strong> ISO 3166-1 Alpha-2 (2 letters) - "US", "GB", "DE"</li>
                    <li><strong>Format:</strong> Use hyphen, not underscore: "en-US" not "en_US"</li>
                    <li><strong>Common errors:</strong> "eng" (should be "en"), "UK" (should be "GB")</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Languages className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-yellow-900 mb-2">Conflicting Hreflang Tags</h3>
                <div className="text-sm text-yellow-800 space-y-2">
                  <p>
                    Each language/region combination should point to only ONE URL. Having multiple pages claim the same
                    hreflang value creates conflicts that search engines cannot resolve.
                  </p>
                  <p className="mt-2">
                    <strong>x-default:</strong> Only ONE page should be marked as x-default (the fallback for unmatched languages).
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-green-900 mb-2">Correct Implementation</h3>
                <div className="text-sm text-green-800 space-y-2">
                  <p><strong>Best practices for hreflang:</strong></p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li>Include self-referential tag (page references itself)</li>
                    <li>Use absolute URLs (not relative paths)</li>
                    <li>Ensure all linked pages return 200 status</li>
                    <li>All linked pages must have reciprocal hreflang tags</li>
                    <li>Place in &lt;head&gt; section or XML sitemap</li>
                    <li>Use x-default for fallback language</li>
                    <li>Keep language variants consistent across site</li>
                  </ul>
                  <div className="mt-3 p-3 bg-green-100 rounded">
                    <p className="font-semibold mb-1">Complete example:</p>
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`<link rel="alternate" hreflang="ru" href="https://example.ru/page" />
<link rel="alternate" hreflang="en" href="https://example.com/page" />
<link rel="alternate" hreflang="de" href="https://example.de/page" />
<link rel="alternate" hreflang="x-default" href="https://example.com/page" />`}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Globe className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-blue-900 mb-2">Why Hreflang Matters</h3>
                <div className="text-sm text-blue-800 space-y-2">
                  <p><strong>Benefits of correct hreflang implementation:</strong></p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li>Users see content in their preferred language</li>
                    <li>Prevents duplicate content issues across languages</li>
                    <li>Improves click-through rates in international search</li>
                    <li>Better user experience for multilingual sites</li>
                    <li>Helps Google serve the right version to the right audience</li>
                  </ul>
                  <p className="mt-2 font-semibold">
                    Note: Hreflang is a hint, not a directive. Search engines may choose to ignore it if they detect
                    inconsistencies or errors in the implementation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
