import { useEffect, useState } from 'react';
import { Heading1, AlertTriangle, Copy, Layers, ExternalLink } from 'lucide-react';
import {
  getH1Issues,
  getMissingH1,
  getMultipleH1,
  getDuplicateH1,
  getH1IssueStats,
  H1IssueFilters,
} from '../../services/h1IssuesService';
import { H1Issue } from '../../types';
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

type TabType = 'all' | 'missing' | 'multiple' | 'duplicate';

export default function H1IssuesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [issues, setIssues] = useState<H1Issue[]>([]);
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
    multiple: 0,
    duplicate: 0,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const filters: H1IssueFilters = {
        searchQuery: searchQuery || undefined,
        sortBy,
        sortOrder,
      };

      let result;
      if (activeTab === 'missing') {
        result = await getMissingH1(filters, currentPage, pageSize);
      } else if (activeTab === 'multiple') {
        result = await getMultipleH1(filters, currentPage, pageSize);
      } else if (activeTab === 'duplicate') {
        result = await getDuplicateH1(filters, currentPage, pageSize);
      } else {
        result = await getH1Issues(filters, currentPage, pageSize);
      }

      setIssues(result.data);
      setTotalItems(result.total);
      setTotalPages(result.totalPages);

      const statsData = await getH1IssueStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading H1 issues:', error);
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
    { id: 'missing', label: 'Missing H1', count: stats.missing },
    { id: 'multiple', label: 'Multiple H1', count: stats.multiple },
    { id: 'duplicate', label: 'Duplicate H1', count: stats.duplicate },
  ];

  const getIssueTypeLabel = (issue: H1Issue): string => {
    if (issue.count === 0) return 'Missing H1';
    if (issue.count > 1) return `Multiple H1 (${issue.count} tags)`;
    if (issue.duplicateUrls && issue.duplicateUrls.length > 0) return 'Duplicate H1';
    return 'H1 Issue';
  };

  const getIssueDescription = (issue: H1Issue): string => {
    if (issue.count === 0) {
      return 'This page has no H1 tag. Every page should have exactly one H1 that describes the main content.';
    }
    if (issue.count > 1) {
      return `This page has ${issue.count} H1 tags. Having multiple H1 tags can confuse search engines about the page topic. Use only one H1 per page.`;
    }
    if (issue.duplicateUrls && issue.duplicateUrls.length > 0) {
      return `This H1 text is duplicated on ${issue.duplicateUrls.length} other page${issue.duplicateUrls.length > 1 ? 's' : ''}. Each page should have a unique H1.`;
    }
    return '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-cyan-100 p-3 rounded-xl">
          <Heading1 className="w-6 h-6 text-cyan-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">H1 Issues</h1>
          <p className="text-sm text-slate-600">Find missing, multiple and duplicate H1 tags</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Issues"
          value={stats.total}
          color="text-slate-600"
          bgColor="bg-slate-100"
          icon={Heading1}
        />
        <StatCard
          label="Missing H1"
          value={stats.missing}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Multiple H1"
          value={stats.multiple}
          color="text-orange-600"
          bgColor="bg-orange-100"
          icon={Layers}
        />
        <StatCard
          label="Duplicate H1"
          value={stats.duplicate}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          icon={Copy}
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
                  placeholder="Search URLs or H1 text..."
                />
              </div>
            </div>

            {loading ? (
              <LoadingState message="Loading H1 issues..." />
            ) : issues.length === 0 ? (
              <EmptyState
                icon={Heading1}
                title="No H1 issues found"
                description="Great! All your pages have proper H1 tags."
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

                            {issue.h1Tags && issue.h1Tags.length > 0 && (
                              <div className="space-y-2 mb-2">
                                {issue.h1Tags.map((h1, idx) => (
                                  <div key={idx} className="bg-slate-50 rounded px-3 py-2">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-xs font-medium text-slate-500">
                                        {issue.count > 1 ? `H1 #${idx + 1}:` : 'H1:'}
                                      </span>
                                    </div>
                                    <p className="text-sm text-slate-700 font-medium">
                                      {h1}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}

                            <p className="text-xs text-slate-600">{getIssueDescription(issue)}</p>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <span className="text-xs text-slate-500">
                              {getRelativeTime(issue.discoveredAt)}
                            </span>
                            {issue.duplicateUrls && issue.duplicateUrls.length > 0 && (
                              <button
                                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                                onClick={() => {
                                  setExpandedIssue(
                                    expandedIssue === issue.id ? null : issue.id
                                  );
                                }}
                              >
                                {expandedIssue === issue.id ? 'Hide Details' : 'Show Duplicates'}
                              </button>
                            )}
                          </div>
                        </div>

                        {expandedIssue === issue.id && issue.duplicateUrls && issue.duplicateUrls.length > 0 && (
                          <div className="pt-4 border-t border-slate-200">
                            <div className="space-y-2">
                              <h4 className="text-sm font-semibold text-slate-900">
                                Also found on {issue.duplicateUrls.length} other page{issue.duplicateUrls.length > 1 ? 's' : ''}:
                              </h4>
                              <div className="space-y-2">
                                {issue.duplicateUrls.slice(0, 5).map((dupUrl, idx) => (
                                  <div
                                    key={idx}
                                    className="bg-slate-50 rounded p-2 text-sm"
                                  >
                                    <a
                                      href={dupUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:underline break-all flex items-center gap-2"
                                    >
                                      <span>{dupUrl}</span>
                                      <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                    </a>
                                  </div>
                                ))}
                                {issue.duplicateUrls.length > 5 && (
                                  <div className="text-xs text-slate-500 ml-2">
                                    +{issue.duplicateUrls.length - 5} more pages
                                  </div>
                                )}
                              </div>
                            </div>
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
          <h2 className="text-lg font-bold text-slate-900 mb-4">H1 Tag Best Practices</h2>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-red-900 mb-2">Missing H1 Tags</h3>
                  <p className="text-sm text-red-800 mb-2">
                    Pages without an H1 tag are missing a critical SEO element. The H1 tag tells search engines
                    and users what the page is about. It's the main heading that should describe the primary
                    topic or purpose of the page.
                  </p>
                  <p className="text-sm text-red-800 font-semibold">
                    Solution: Add exactly one H1 tag to every page that clearly describes its content.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Layers className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-orange-900 mb-2">Multiple H1 Tags</h3>
                  <p className="text-sm text-orange-800 mb-2">
                    Having multiple H1 tags on a single page can confuse search engines about which is the
                    main topic. While HTML5 technically allows multiple H1s in different sections, from an
                    SEO perspective, it's best to have only one H1 that represents the primary heading.
                  </p>
                  <div className="text-sm text-orange-800 space-y-1 mt-2">
                    <p className="font-semibold">Common causes:</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>Logo wrapped in an H1 tag</li>
                      <li>Multiple content sections each with an H1</li>
                      <li>Sidebar or footer elements using H1</li>
                      <li>Template issues creating duplicate H1s</li>
                    </ul>
                  </div>
                  <p className="text-sm text-orange-800 font-semibold mt-2">
                    Solution: Use only one H1 per page. Use H2-H6 for subheadings in a hierarchical structure.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Copy className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-900 mb-2">Duplicate H1 Tags</h3>
                  <p className="text-sm text-yellow-800 mb-2">
                    Using the same H1 text across multiple pages makes it difficult for search engines to
                    differentiate between pages and understand what makes each page unique. Each page should
                    have its own distinctive H1 that accurately describes its specific content.
                  </p>
                  <div className="text-sm text-yellow-800 space-y-1 mt-2">
                    <p className="font-semibold">Common issues:</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>Template-generated H1s (e.g., "Welcome to Our Site")</li>
                      <li>Category pages with generic headings</li>
                      <li>Product pages using brand name only</li>
                      <li>Blog posts with identical titles</li>
                    </ul>
                  </div>
                  <p className="text-sm text-yellow-800 font-semibold mt-2">
                    Solution: Create unique, descriptive H1 tags for each page that reflect its specific content.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-green-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                  ✓
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-green-900 mb-2">Optimal H1 Guidelines</h3>
                  <div className="text-sm text-green-800 space-y-2">
                    <p>Follow these best practices for effective H1 tags:</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li><strong>One per page:</strong> Use exactly one H1 tag on each page</li>
                      <li><strong>Descriptive:</strong> Clearly describe the page's main topic</li>
                      <li><strong>Unique:</strong> Make each H1 different across your site</li>
                      <li><strong>Include keywords:</strong> Use relevant keywords naturally</li>
                      <li><strong>Readable length:</strong> Keep it concise (30-70 characters ideal)</li>
                      <li><strong>Match content:</strong> Ensure H1 aligns with page content</li>
                      <li><strong>Use hierarchy:</strong> Follow with H2, H3, etc. for subheadings</li>
                      <li><strong>Front-load keywords:</strong> Place important words at the beginning</li>
                    </ul>
                    <div className="mt-3 p-3 bg-green-100 rounded">
                      <p className="font-semibold mb-1">Example of good H1 structure:</p>
                      <ul className="list-none space-y-1 text-xs font-mono">
                        <li>&lt;h1&gt;Premium Leather Messenger Bags - Handcrafted&lt;/h1&gt;</li>
                        <li>&lt;h2&gt;Features and Benefits&lt;/h2&gt;</li>
                        <li>&lt;h3&gt;Durable Construction&lt;/h3&gt;</li>
                        <li>&lt;h3&gt;Multiple Compartments&lt;/h3&gt;</li>
                        <li>&lt;h2&gt;Available Sizes&lt;/h2&gt;</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Heading1 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-blue-900 mb-2">H1 vs Title Tag</h3>
                  <div className="text-sm text-blue-800 space-y-2">
                    <p>
                      While related, H1 and title tags serve different purposes:
                    </p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li><strong>Title tag:</strong> Shows in browser tab and search results (SEO meta tag)</li>
                      <li><strong>H1 tag:</strong> Main heading visible on the page itself (HTML element)</li>
                    </ul>
                    <p className="mt-2">
                      They can be identical or similar, but the H1 is typically slightly more descriptive
                      since it's not limited by SERP display constraints. The title tag focuses on click-through
                      rate from search results, while the H1 focuses on page content clarity.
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
