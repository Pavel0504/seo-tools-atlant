import { useEffect, useState } from 'react';
import { FileQuestion, AlertTriangle, Copy, FileText, ExternalLink, Layers } from 'lucide-react';
import {
  getContentIssues,
  getDuplicateContent,
  getThinContent,
  getEmptyPages,
  getContentIssueStats,
  ContentIssueFilters,
} from '../../services/contentIssuesService';
import { ContentIssue } from '../../types';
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

type TabType = 'all' | 'duplicate' | 'thin' | 'empty';

export default function ContentIssuesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [issues, setIssues] = useState<ContentIssue[]>([]);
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
    duplicate: 0,
    thin: 0,
    empty: 0,
    averageWordCount: 0,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const filters: ContentIssueFilters = {
        searchQuery: searchQuery || undefined,
        sortBy,
        sortOrder,
      };

      let result;
      if (activeTab === 'duplicate') {
        result = await getDuplicateContent(filters, currentPage, pageSize);
      } else if (activeTab === 'thin') {
        result = await getThinContent(filters, currentPage, pageSize);
      } else if (activeTab === 'empty') {
        result = await getEmptyPages(filters, currentPage, pageSize);
      } else {
        result = await getContentIssues(filters, currentPage, pageSize);
      }

      setIssues(result.data);
      setTotalItems(result.total);
      setTotalPages(result.totalPages);

      const statsData = await getContentIssueStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading content issues:', error);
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
    { id: 'duplicate', label: 'Duplicate Content', count: stats.duplicate },
    { id: 'thin', label: 'Thin Content', count: stats.thin },
    { id: 'empty', label: 'Empty Pages', count: stats.empty },
  ];

  const getIssueTypeLabel = (issue: ContentIssue): string => {
    if (issue.issueType === 'empty') return 'Empty Page';
    if (issue.issueType === 'thin') return `Thin Content (${issue.wordCount || 0} words)`;
    if (issue.issueType === 'duplicate') {
      const similarity = issue.contentSimilarity ? Math.round(issue.contentSimilarity) : 0;
      return `Duplicate Content (${similarity}% similar)`;
    }
    return 'Content Issue';
  };

  const getIssueDescription = (issue: ContentIssue): string => {
    if (issue.issueType === 'empty') {
      return 'This page has no meaningful content. Empty pages provide no value to users and harm SEO.';
    }
    if (issue.issueType === 'thin') {
      return `This page has only ${issue.wordCount || 0} words. Thin content typically has less than 200 words and may not provide enough value.`;
    }
    if (issue.issueType === 'duplicate') {
      const count = issue.duplicateUrls?.length || 0;
      const similarity = issue.contentSimilarity ? Math.round(issue.contentSimilarity) : 0;
      return `This content is ${similarity}% similar to ${count} other page${count !== 1 ? 's' : ''}. Duplicate content confuses search engines.`;
    }
    return '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-rose-100 p-3 rounded-xl">
          <FileQuestion className="w-6 h-6 text-rose-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Content Issues</h1>
          <p className="text-sm text-slate-600">Detect duplicate, thin and empty content</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Duplicate Content"
          value={stats.duplicate}
          color="text-orange-600"
          bgColor="bg-orange-100"
          icon={Copy}
        />
        <StatCard
          label="Thin Content"
          value={stats.thin}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          icon={FileText}
        />
        <StatCard
          label="Empty Pages"
          value={stats.empty}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Avg Word Count"
          value={stats.averageWordCount || 'N/A'}
          color="text-slate-600"
          bgColor="bg-slate-100"
          icon={Layers}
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
                  placeholder="Search URLs..."
                />
              </div>
            </div>

            {loading ? (
              <LoadingState message="Loading content issues..." />
            ) : issues.length === 0 ? (
              <EmptyState
                icon={FileQuestion}
                title="No content issues found"
                description="Great! Your website content quality looks good."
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
                                {expandedIssue === issue.id ? 'Hide Duplicates' : 'Show Duplicates'}
                              </button>
                            )}
                          </div>
                        </div>

                        {expandedIssue === issue.id && issue.duplicateUrls && issue.duplicateUrls.length > 0 && (
                          <div className="pt-4 border-t border-slate-200">
                            <div className="space-y-2">
                              <h4 className="text-sm font-semibold text-slate-900">
                                Similar content found on {issue.duplicateUrls.length} other page{issue.duplicateUrls.length > 1 ? 's' : ''}:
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
          <h2 className="text-lg font-bold text-slate-900 mb-4">Content Quality Best Practices</h2>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-red-900 mb-2">Empty Pages (Critical)</h3>
                  <div className="text-sm text-red-800 space-y-2">
                    <p>
                      Empty pages have no meaningful content and provide zero value to users. They harm SEO
                      by wasting crawl budget and creating poor user experience.
                    </p>
                    <div>
                      <p className="font-semibold mb-1">Common causes:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Placeholder pages left in production</li>
                        <li>Technical errors preventing content display</li>
                        <li>Content management system issues</li>
                        <li>Pages created but never populated</li>
                      </ul>
                    </div>
                    <p className="mt-2 font-semibold">
                      Solution: Either add substantial content to these pages or remove them and set up 301 redirects.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-900 mb-2">Thin Content (Warning)</h3>
                  <div className="text-sm text-yellow-800 space-y-2">
                    <p>
                      Thin content pages typically have less than 200 words and don't provide enough information
                      to satisfy user intent. These pages often struggle to rank well in search results.
                    </p>
                    <div>
                      <p className="font-semibold mb-1">Why thin content is problematic:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Insufficient information to answer user queries</li>
                        <li>Higher bounce rates due to lack of value</li>
                        <li>Lower rankings in search engines</li>
                        <li>Potential Panda algorithm penalties</li>
                        <li>Poor user experience and engagement</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold mb-1 mt-2">Word count guidelines:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li><strong>Blog posts:</strong> 1,000-2,500 words minimum</li>
                        <li><strong>Product pages:</strong> 300-500 words minimum</li>
                        <li><strong>Category pages:</strong> 200-400 words minimum</li>
                        <li><strong>Service pages:</strong> 500-1,000 words minimum</li>
                      </ul>
                    </div>
                    <p className="mt-2 font-semibold">
                      Solution: Expand content with valuable information, FAQs, examples, or consolidate multiple thin pages into comprehensive guides.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Copy className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-orange-900 mb-2">Duplicate Content</h3>
                  <div className="text-sm text-orange-800 space-y-2">
                    <p>
                      Duplicate content occurs when identical or very similar content appears on multiple URLs.
                      This confuses search engines about which version to rank and dilutes link equity.
                    </p>
                    <div>
                      <p className="font-semibold mb-1">Types of duplicate content:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li><strong>Internal duplicates:</strong> Same content on multiple pages of your site</li>
                        <li><strong>URL parameters:</strong> Session IDs, tracking codes creating duplicate URLs</li>
                        <li><strong>WWW vs non-WWW:</strong> Same content on both versions</li>
                        <li><strong>HTTP vs HTTPS:</strong> Mixed protocol access</li>
                        <li><strong>Printer-friendly versions:</strong> Duplicate print pages</li>
                        <li><strong>Scraped content:</strong> Content copied from other sites</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold mb-1 mt-2">SEO impact:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Search engines may not index all versions</li>
                        <li>Link equity gets split between duplicate pages</li>
                        <li>Wrong page version may rank in search results</li>
                        <li>Wasted crawl budget on duplicate content</li>
                      </ul>
                    </div>
                    <p className="mt-2 font-semibold">
                      Solution: Use canonical tags, 301 redirects, or noindex directives. Consolidate duplicate pages or make content unique.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-green-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                  !
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-green-900 mb-2">Creating Quality Content</h3>
                  <div className="text-sm text-green-800 space-y-2">
                    <div>
                      <p className="font-semibold mb-1">Best practices for content quality:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li><strong>Unique value:</strong> Provide information not found elsewhere</li>
                        <li><strong>Comprehensive coverage:</strong> Thoroughly address user intent</li>
                        <li><strong>Original content:</strong> Write unique content, never copy</li>
                        <li><strong>Regular updates:</strong> Keep content fresh and current</li>
                        <li><strong>Proper formatting:</strong> Use headings, lists, images</li>
                        <li><strong>User-focused:</strong> Write for humans, not just search engines</li>
                        <li><strong>Expert authority:</strong> Demonstrate expertise and credibility</li>
                        <li><strong>Engaging writing:</strong> Keep readers interested</li>
                      </ul>
                    </div>
                    <div className="mt-3 p-3 bg-green-100 rounded">
                      <p className="font-semibold mb-1">Quality content checklist:</p>
                      <ul className="list-none space-y-1 text-xs">
                        <li>Answers user questions completely</li>
                        <li>Includes relevant examples and data</li>
                        <li>Has clear structure with headings</li>
                        <li>Uses multimedia (images, videos) when appropriate</li>
                        <li>Provides actionable takeaways</li>
                        <li>Links to authoritative sources</li>
                        <li>Optimized for readability</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <FileQuestion className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-blue-900 mb-2">Content Audit Process</h3>
                  <div className="text-sm text-blue-800 space-y-2">
                    <p>
                      Regular content audits help maintain quality across your site. Follow this process:
                    </p>
                    <div>
                      <p className="font-semibold mb-1">Step-by-step audit:</p>
                      <ol className="list-decimal list-inside ml-2 space-y-1">
                        <li>Identify all content issues using this tool</li>
                        <li>Categorize pages by priority (traffic, importance)</li>
                        <li>Decide: improve, consolidate, or remove</li>
                        <li>Expand thin content with valuable information</li>
                        <li>Make duplicate content unique or canonical</li>
                        <li>Remove or redirect empty pages</li>
                        <li>Monitor results and rankings after changes</li>
                      </ol>
                    </div>
                    <p className="mt-2 font-semibold">
                      Schedule regular content audits quarterly to maintain quality and improve SEO performance.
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
