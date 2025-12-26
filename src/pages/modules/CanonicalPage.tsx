import { useEffect, useState } from 'react';
import { Link as LinkIcon, AlertTriangle, ExternalLink, Link2Off, GitBranch } from 'lucide-react';
import {
  getCanonicalIssues,
  getMissingCanonical,
  getIncorrectCanonical,
  getCanonicalChains,
  getNonCanonicalPages,
  getCanonicalStats,
  CanonicalFilters,
} from '../../services/canonicalService';
import { CanonicalIssue } from '../../types';
import {
  Card,
  Tabs,
  Tab,
  Pagination,
  SearchInput,
  LoadingState,
  StatCard,
  Badge,
  EmptyState,
} from '../../components/ui';
import { getRelativeTime, truncateUrl } from '../../types';
import CanonicalChainVisual from '../../components/CanonicalChainVisual';

type TabType = 'all' | 'missing' | 'incorrect' | 'chains' | 'non_canonical';

export default function CanonicalPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [issues, setIssues] = useState<CanonicalIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [sortBy] = useState('detected_at');
  const [sortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIssue, setExpandedIssue] = useState<string | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    missing: 0,
    incorrect: 0,
    chains: 0,
    nonCanonical: 0,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const filters: CanonicalFilters = {
        searchQuery: searchQuery || undefined,
        sortBy,
        sortOrder,
      };

      let result;
      if (activeTab === 'missing') {
        result = await getMissingCanonical(filters, currentPage, pageSize);
      } else if (activeTab === 'incorrect') {
        result = await getIncorrectCanonical(filters, currentPage, pageSize);
      } else if (activeTab === 'chains') {
        result = await getCanonicalChains(filters, currentPage, pageSize);
      } else if (activeTab === 'non_canonical') {
        result = await getNonCanonicalPages(filters, currentPage, pageSize);
      } else {
        result = await getCanonicalIssues(filters, currentPage, pageSize);
      }

      setIssues(result.data);
      setTotalItems(result.total);
      setTotalPages(result.totalPages);

      const statsData = await getCanonicalStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading canonical issues:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, currentPage, pageSize, sortBy, sortOrder, searchQuery]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId as TabType);
    setCurrentPage(1);
    setExpandedIssue(null);
  };

  const tabs: Tab[] = [
    { id: 'all', label: 'All Issues', count: stats.total },
    { id: 'missing', label: 'Missing Canonical', count: stats.missing },
    { id: 'incorrect', label: 'Incorrect Canonical', count: stats.incorrect },
    { id: 'chains', label: 'Canonical Chains', count: stats.chains },
    { id: 'non_canonical', label: 'Non-Canonical Pages', count: stats.nonCanonical },
  ];

  const getIssueTypeLabel = (issue: CanonicalIssue): string => {
    if (!issue.canonicalUrl) return 'Missing Canonical Tag';
    if (issue.chain && issue.chain.length > 0) return 'Canonical Chain';
    if (!issue.selfReferencing && issue.canonicalUrl !== issue.url) return 'Non-Canonical Page';
    return 'Incorrect Canonical';
  };

  const getIssueDescription = (issue: CanonicalIssue): string => {
    if (!issue.canonicalUrl) {
      return 'This page is missing a canonical tag. Every page should specify its canonical URL.';
    }
    if (issue.chain && issue.chain.length > 0) {
      return `This page has a canonical chain of ${issue.chain.length} URLs. Search engines may not follow long chains.`;
    }
    if (!issue.selfReferencing && issue.canonicalUrl !== issue.url) {
      return `This page is accessible but has a canonical tag pointing to another URL: ${truncateUrl(issue.canonicalUrl, 80)}`;
    }
    return `The canonical URL may be incorrect or pointing to a page with errors.`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-teal-100 p-3 rounded-xl">
          <LinkIcon className="w-6 h-6 text-teal-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Canonical URL Issues</h1>
          <p className="text-sm text-slate-600">Monitor canonical tags and prevent duplicate content</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Missing Canonical"
          value={stats.missing}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Incorrect Canonical"
          value={stats.incorrect}
          color="text-orange-600"
          bgColor="bg-orange-100"
          icon={Link2Off}
        />
        <StatCard
          label="Canonical Chains"
          value={stats.chains}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          icon={GitBranch}
        />
        <StatCard
          label="Non-Canonical Pages"
          value={stats.nonCanonical}
          color="text-blue-600"
          bgColor="bg-blue-100"
          icon={LinkIcon}
        />
      </div>

      <Card>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={handleTabChange}>
          <div className="space-y-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search URLs or canonical URLs..."
                />
              </div>
            </div>

            {loading ? (
              <LoadingState message="Loading canonical issues..." />
            ) : issues.length === 0 ? (
              <EmptyState
                icon={LinkIcon}
                title="No canonical issues found"
                description="Great! All your canonical tags are properly configured."
              />
            ) : (
              <>
                <div className="space-y-4">
                  {issues.map((issue) => (
                    <Card
                      key={issue.id}
                      className="transition-all hover:shadow-md"
                      hover
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2">
                              <Badge severity={issue.severity} />
                              <span className="text-sm font-semibold text-slate-900">
                                {getIssueTypeLabel(issue)}
                              </span>
                            </div>

                            <div className="space-y-2 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-slate-500 min-w-16">Page:</span>
                                <a
                                  href={issue.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <span className="truncate max-w-2xl">{truncateUrl(issue.url, 100)}</span>
                                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                </a>
                              </div>

                              {issue.canonicalUrl && (
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-slate-500 min-w-16">Canonical:</span>
                                  <a
                                    href={issue.canonicalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-green-600 hover:text-green-800 hover:underline flex items-center gap-1"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <span className="truncate max-w-2xl">{truncateUrl(issue.canonicalUrl, 100)}</span>
                                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                  </a>
                                </div>
                              )}
                            </div>

                            <p className="text-xs text-slate-600">{getIssueDescription(issue)}</p>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <span className="text-xs text-slate-500">
                              {getRelativeTime(issue.discoveredAt)}
                            </span>
                            {issue.chain && issue.chain.length > 0 && (
                              <button
                                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                                onClick={() => {
                                  setExpandedIssue(
                                    expandedIssue === issue.id ? null : issue.id
                                  );
                                }}
                              >
                                {expandedIssue === issue.id ? 'Hide Chain' : 'Show Chain'}
                              </button>
                            )}
                          </div>
                        </div>

                        {expandedIssue === issue.id && issue.chain && issue.chain.length > 0 && (
                          <div className="pt-4 border-t border-slate-200">
                            <h4 className="text-sm font-semibold text-slate-900 mb-3">
                              Canonical Chain Visualization:
                            </h4>
                            <CanonicalChainVisual chain={issue.chain} />
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>

                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    totalItems={totalItems}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                  />
                )}
              </>
            )}
          </div>
        </Tabs>
      </Card>

      {issues.length > 0 && (
        <Card>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Canonical Tag Best Practices</h2>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-red-900 mb-2">Missing Canonical Tags</h3>
                  <p className="text-sm text-red-800 mb-2">
                    Pages without canonical tags leave it up to search engines to determine which version of a page
                    is the primary one. This can lead to duplicate content issues and diluted ranking signals.
                  </p>
                  <p className="text-sm text-red-800 font-semibold">
                    Solution: Add a self-referencing canonical tag to every page: &lt;link rel="canonical" href="https://example.com/page-url" /&gt;
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Link2Off className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-orange-900 mb-2">Incorrect Canonical URLs</h3>
                  <p className="text-sm text-orange-800 mb-2">
                    Canonical tags that point to non-existent pages (404), redirected pages (301/302), or error pages
                    confuse search engines and prevent proper indexation.
                  </p>
                  <div className="text-sm text-orange-800 space-y-1 mt-2">
                    <p className="font-semibold">Common issues:</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>Canonical pointing to a 404 page</li>
                      <li>Canonical pointing to a redirected URL</li>
                      <li>Canonical pointing to a page with errors</li>
                      <li>HTTP vs HTTPS mismatch</li>
                    </ul>
                  </div>
                  <p className="text-sm text-orange-800 font-semibold mt-2">
                    Solution: Ensure canonical tags always point to accessible, indexable pages with 200 status codes.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <GitBranch className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-900 mb-2">Canonical Chains</h3>
                  <p className="text-sm text-yellow-800 mb-2">
                    When page A has a canonical to page B, and page B has a canonical to page C, this creates a
                    canonical chain. Search engines may not follow long chains and might not consolidate signals properly.
                  </p>
                  <div className="text-sm text-yellow-800 space-y-1 mt-2">
                    <p className="font-semibold">Example of canonical chain:</p>
                    <ul className="list-none ml-2 space-y-1 text-xs font-mono">
                      <li>Page A: &lt;link rel="canonical" href="page-b" /&gt;</li>
                      <li>Page B: &lt;link rel="canonical" href="page-c" /&gt;</li>
                      <li>Page C: &lt;link rel="canonical" href="page-c" /&gt; (self-referencing)</li>
                    </ul>
                  </div>
                  <p className="text-sm text-yellow-800 font-semibold mt-2">
                    Solution: Update page A to point directly to page C, eliminating the chain.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <LinkIcon className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-blue-900 mb-2">Non-Canonical Pages</h3>
                  <p className="text-sm text-blue-800 mb-2">
                    Pages that are accessible (return 200) but have a canonical tag pointing to a different URL.
                    This is often intentional for handling URL parameters, pagination, or duplicate content.
                  </p>
                  <div className="text-sm text-blue-800 space-y-1 mt-2">
                    <p className="font-semibold">Common legitimate use cases:</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>URL parameters: /products?sort=price → /products</li>
                      <li>Pagination: /blog/page/2 → /blog</li>
                      <li>Tracking parameters: /page?utm_source=email → /page</li>
                      <li>Session IDs: /page?sessionid=123 → /page</li>
                      <li>Print versions: /article/print → /article</li>
                    </ul>
                  </div>
                  <p className="text-sm text-blue-800 font-semibold mt-2">
                    This is typically correct behavior. Just verify these pages shouldn't be the canonical version.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-green-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                  !
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-green-900 mb-2">Optimal Canonical Tag Guidelines</h3>
                  <div className="text-sm text-green-800 space-y-2">
                    <p>Follow these best practices for canonical tags:</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li><strong>Self-referencing:</strong> Every page should have a canonical tag pointing to itself</li>
                      <li><strong>Absolute URLs:</strong> Always use full absolute URLs (https://example.com/page)</li>
                      <li><strong>Accessible:</strong> Canonical URLs must return 200 status codes</li>
                      <li><strong>Indexable:</strong> Don't use canonical to point to noindex pages</li>
                      <li><strong>No chains:</strong> Avoid canonical chains - point directly to final URL</li>
                      <li><strong>One per page:</strong> Only one canonical tag per page</li>
                      <li><strong>Match protocol:</strong> Use HTTPS if your site is HTTPS</li>
                      <li><strong>Consistent:</strong> Be consistent with trailing slashes and URL structure</li>
                    </ul>
                    <div className="mt-3 p-3 bg-green-100 rounded">
                      <p className="font-semibold mb-1">Example of proper canonical tag:</p>
                      <code className="text-xs">&lt;link rel="canonical" href="https://example.com/products/item-name" /&gt;</code>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <LinkIcon className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">Why Canonical Tags Matter</h3>
                  <div className="text-sm text-slate-700 space-y-2">
                    <p><strong>Prevent duplicate content:</strong> Tell search engines which version of a page is the primary one.</p>
                    <p><strong>Consolidate signals:</strong> Combine ranking signals from similar/duplicate pages to the canonical URL.</p>
                    <p><strong>Manage URL parameters:</strong> Handle tracking parameters, session IDs, and filters without hurting SEO.</p>
                    <p><strong>Control indexation:</strong> Guide search engines to index the version you prefer.</p>
                    <p className="mt-2 font-semibold">
                      Note: Canonical tags are hints to search engines, not directives. Search engines may choose to ignore them
                      if they determine a different URL is more appropriate as the canonical version.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
