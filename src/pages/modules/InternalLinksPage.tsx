import { useEffect, useState } from 'react';
import { Link2, AlertTriangle, GitBranch, Layers, ExternalLink, TrendingDown } from 'lucide-react';
import {
  getInternalLinkIssues,
  getBrokenLinks,
  getOrphanPages,
  getDeepPages,
  getInternalLinkStats,
  InternalLinkFilters,
} from '../../services/internalLinksService';
import { InternalLinkIssue } from '../../types';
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

type TabType = 'all' | 'broken' | 'orphan' | 'deep';

export default function InternalLinksPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [issues, setIssues] = useState<InternalLinkIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [sortBy] = useState('detected_at');
  const [sortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    brokenLinks: 0,
    orphanPages: 0,
    deepPages: 0,
    averageDepth: 0,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const filters: InternalLinkFilters = {
        searchQuery: searchQuery || undefined,
        sortBy,
        sortOrder,
      };

      let result;
      if (activeTab === 'broken') {
        result = await getBrokenLinks(filters, currentPage, pageSize);
      } else if (activeTab === 'orphan') {
        result = await getOrphanPages(filters, currentPage, pageSize);
      } else if (activeTab === 'deep') {
        result = await getDeepPages(filters, currentPage, pageSize);
      } else {
        result = await getInternalLinkIssues(filters, currentPage, pageSize);
      }

      setIssues(result.data);
      setTotalItems(result.total);
      setTotalPages(result.totalPages);

      const statsData = await getInternalLinkStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading internal link issues:', error);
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
  };

  const tabs: Tab[] = [
    { id: 'all', label: 'All Issues', count: stats.total },
    { id: 'broken', label: 'Broken Links', count: stats.brokenLinks },
    { id: 'orphan', label: 'Orphan Pages', count: stats.orphanPages },
    { id: 'deep', label: 'Deep Pages', count: stats.deepPages },
  ];

  const getIssueTypeLabel = (issue: InternalLinkIssue): string => {
    if (issue.linkType === 'broken_link') return 'Broken Internal Link';
    if (issue.linkType === 'orphan') return 'Orphan Page';
    if (issue.linkType === 'deep') return `Deep Page (Level ${issue.depth})`;
    return 'Internal Link Issue';
  };

  const getIssueDescription = (issue: InternalLinkIssue): string => {
    if (issue.linkType === 'broken_link') {
      return `This page links to a broken URL that returns an error. ${issue.incomingLinks || 0} page${issue.incomingLinks !== 1 ? 's' : ''} link to this broken resource.`;
    }
    if (issue.linkType === 'orphan') {
      return 'This page has no incoming internal links from other pages on your site. It may be difficult for users and search engines to discover.';
    }
    if (issue.linkType === 'deep') {
      return `This page is ${issue.depth} levels deep in your site structure. Pages this deep may not receive sufficient link equity and may be harder to discover.`;
    }
    return '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-sky-100 p-3 rounded-xl">
          <Link2 className="w-6 h-6 text-sky-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Internal Links Issues</h1>
          <p className="text-sm text-slate-600">Find broken links, orphan pages and deep pages</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Broken Links"
          value={stats.brokenLinks}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Orphan Pages"
          value={stats.orphanPages}
          color="text-orange-600"
          bgColor="bg-orange-100"
          icon={GitBranch}
        />
        <StatCard
          label="Deep Pages"
          value={stats.deepPages}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          icon={Layers}
        />
        <StatCard
          label="Avg Depth"
          value={stats.averageDepth || 'N/A'}
          color="text-slate-600"
          bgColor="bg-slate-100"
          icon={TrendingDown}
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
                  placeholder="Search URLs, target URLs or anchor text..."
                />
              </div>
            </div>

            {loading ? (
              <LoadingState message="Loading internal link issues..." />
            ) : issues.length === 0 ? (
              <EmptyState
                icon={Link2}
                title="No internal link issues found"
                description="Great! Your internal linking structure looks healthy."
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
                              {issue.incomingLinks !== undefined && issue.incomingLinks > 0 && (
                                <span className="text-xs text-slate-500">
                                  {issue.incomingLinks} incoming link{issue.incomingLinks !== 1 ? 's' : ''}
                                </span>
                              )}
                            </div>

                            <div className="space-y-2 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-slate-500 min-w-16">
                                  {issue.linkType === 'broken_link' ? 'Source:' : 'Page:'}
                                </span>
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

                              {issue.targetUrl && (
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-slate-500 min-w-16">Target:</span>
                                  <a
                                    href={issue.targetUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-red-600 hover:text-red-800 hover:underline flex items-center gap-1"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <span className="truncate max-w-2xl">{truncateUrl(issue.targetUrl, 100)}</span>
                                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                  </a>
                                </div>
                              )}

                              {issue.anchorText && (
                                <div className="flex items-start gap-2">
                                  <span className="text-xs text-slate-500 min-w-16">Anchor:</span>
                                  <span className="text-sm text-slate-700 flex-1">"{issue.anchorText}"</span>
                                </div>
                              )}
                            </div>

                            <p className="text-xs text-slate-600">{getIssueDescription(issue)}</p>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <span className="text-xs text-slate-500">
                              {getRelativeTime(issue.discoveredAt)}
                            </span>
                          </div>
                        </div>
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
          <h2 className="text-lg font-bold text-slate-900 mb-4">Internal Linking Best Practices</h2>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-red-900 mb-2">Broken Internal Links</h3>
                  <div className="text-sm text-red-800 space-y-2">
                    <p>
                      Broken internal links create a poor user experience and waste link equity. They occur when
                      pages link to URLs that return 404 errors or other HTTP errors.
                    </p>
                    <div>
                      <p className="font-semibold mb-1">Common causes:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Pages deleted without updating links</li>
                        <li>URL structure changes without redirects</li>
                        <li>Typos in href attributes</li>
                        <li>Incorrect relative/absolute paths</li>
                      </ul>
                    </div>
                    <p className="mt-2 font-semibold">
                      Solution: Update all links to point to correct URLs or set up 301 redirects from old URLs to new ones.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <GitBranch className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-orange-900 mb-2">Orphan Pages</h3>
                  <div className="text-sm text-orange-800 space-y-2">
                    <p>
                      Orphan pages have no internal links pointing to them from other pages on your site. This makes
                      them extremely difficult for users to discover and reduces their SEO value.
                    </p>
                    <div>
                      <p className="font-semibold mb-1">Why orphan pages are problematic:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Search engines may not crawl or index them effectively</li>
                        <li>No link equity flows to these pages</li>
                        <li>Users cannot navigate to them naturally</li>
                        <li>Lower visibility in site architecture</li>
                      </ul>
                    </div>
                    <p className="mt-2 font-semibold">
                      Solution: Add relevant internal links from related pages, include in navigation menus, or add to sitemaps if intentional.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Layers className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-900 mb-2">Deep Pages</h3>
                  <div className="text-sm text-yellow-800 space-y-2">
                    <p>
                      Deep pages are buried many levels deep in your site structure. The deeper a page is, the less
                      link equity it receives and the harder it is for users and search engines to discover.
                    </p>
                    <div>
                      <p className="font-semibold mb-1">Optimal site structure:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Homepage (Level 0)</li>
                        <li>Main sections/categories (Level 1-2)</li>
                        <li>Subsections/pages (Level 2-3)</li>
                        <li>Detailed content (Level 3-4 max)</li>
                      </ul>
                    </div>
                    <p className="mt-2">
                      <strong>Recommendation:</strong> Keep important pages within 3 clicks of the homepage.
                      Flatten deep hierarchies by promoting important content or adding strategic internal links.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-green-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                  ✓
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-green-900 mb-2">Optimal Internal Linking Strategy</h3>
                  <div className="text-sm text-green-800 space-y-2">
                    <div>
                      <p className="font-semibold mb-1">Best practices:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li><strong>Descriptive anchor text:</strong> Use relevant keywords in link text</li>
                        <li><strong>Contextual linking:</strong> Link from related content naturally</li>
                        <li><strong>Shallow hierarchy:</strong> Keep important pages close to homepage</li>
                        <li><strong>Hub pages:</strong> Create topic hubs that link to related content</li>
                        <li><strong>Navigation:</strong> Use clear, consistent navigation structure</li>
                        <li><strong>Breadcrumbs:</strong> Implement breadcrumb navigation for deep pages</li>
                        <li><strong>Footer links:</strong> Use footer for important deep pages</li>
                        <li><strong>Related content:</strong> Add related posts/products sections</li>
                      </ul>
                    </div>
                    <div className="mt-3 p-3 bg-green-100 rounded">
                      <p className="font-semibold mb-1">Link equity distribution:</p>
                      <p className="text-xs">
                        Internal links pass link equity (PageRank) from one page to another. Strategic internal linking
                        helps distribute this value throughout your site, improving the ranking potential of all pages.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Link2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-blue-900 mb-2">How Many Internal Links Per Page?</h3>
                  <div className="text-sm text-blue-800 space-y-2">
                    <p>
                      While there's no strict limit, Google recommends keeping the number of links per page to a
                      reasonable amount (historically suggested as fewer than 100-150, though modern crawlers can handle more).
                    </p>
                    <div>
                      <p className="font-semibold mb-1">Guidelines:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Focus on quality over quantity</li>
                        <li>Ensure links are relevant and add value</li>
                        <li>Avoid excessive footer/sidebar links</li>
                        <li>Prioritize important pages with more internal links</li>
                        <li>Use nofollow sparingly for internal links</li>
                      </ul>
                    </div>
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
