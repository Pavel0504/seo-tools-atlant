import { useEffect, useState } from 'react';
import { AlignLeft, AlertTriangle, Copy, ArrowRightLeft, FileText, ExternalLink } from 'lucide-react';
import {
  getMetaDescriptionIssues,
  getMissingDescriptions,
  getDuplicateDescriptions,
  getLongDescriptions,
  getShortDescriptions,
  getMetaDescriptionStats,
  MetaDescriptionFilters,
} from '../../services/metaDescriptionService';
import { MetaDescriptionIssue } from '../../types';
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
import SerpPreview from '../../components/SerpPreview';

type TabType = 'all' | 'missing' | 'duplicate' | 'long' | 'short';

export default function MetaDescriptionPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [issues, setIssues] = useState<MetaDescriptionIssue[]>([]);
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
    duplicate: 0,
    tooLong: 0,
    tooShort: 0,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const filters: MetaDescriptionFilters = {
        searchQuery: searchQuery || undefined,
        sortBy,
        sortOrder,
      };

      let result;
      if (activeTab === 'missing') {
        result = await getMissingDescriptions(filters, currentPage, pageSize);
      } else if (activeTab === 'duplicate') {
        result = await getDuplicateDescriptions(filters, currentPage, pageSize);
      } else if (activeTab === 'long') {
        result = await getLongDescriptions(filters, currentPage, pageSize);
      } else if (activeTab === 'short') {
        result = await getShortDescriptions(filters, currentPage, pageSize);
      } else {
        result = await getMetaDescriptionIssues(filters, currentPage, pageSize);
      }

      setIssues(result.data);
      setTotalItems(result.total);
      setTotalPages(result.totalPages);

      const statsData = await getMetaDescriptionStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading meta description issues:', error);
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
    { id: 'missing', label: 'Missing', count: stats.missing },
    { id: 'duplicate', label: 'Duplicate', count: stats.duplicate },
    { id: 'long', label: 'Too Long', count: stats.tooLong },
    { id: 'short', label: 'Too Short', count: stats.tooShort },
  ];

  const getIssueTypeLabel = (issue: MetaDescriptionIssue): string => {
    if (!issue.description) return 'Missing Meta Description';
    if (issue.duplicateUrls && issue.duplicateUrls.length > 0) return 'Duplicate Meta Description';
    if (issue.length && issue.length > 160) return 'Too Long';
    if (issue.length && issue.length < 120) return 'Too Short';
    return 'Meta Description Issue';
  };

  const getIssueDescription = (issue: MetaDescriptionIssue): string => {
    if (!issue.description) {
      return 'This page is missing a meta description. Search engines may auto-generate one from page content.';
    }
    if (issue.duplicateUrls && issue.duplicateUrls.length > 0) {
      return `This meta description is duplicated on ${issue.duplicateUrls.length} other page${issue.duplicateUrls.length > 1 ? 's' : ''}.`;
    }
    if (issue.length && issue.length > 160) {
      return `Meta description is ${issue.length} characters. Google typically shows ~160 characters. The excess will be truncated.`;
    }
    if (issue.length && issue.length < 120) {
      return `Meta description is only ${issue.length} characters. Recommended minimum is 120 characters for better visibility.`;
    }
    return '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-green-100 p-3 rounded-xl">
          <AlignLeft className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Meta Description Issues</h1>
          <p className="text-sm text-slate-600">Track missing, duplicate, long and short meta descriptions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Missing Descriptions"
          value={stats.missing}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Duplicate Descriptions"
          value={stats.duplicate}
          color="text-orange-600"
          bgColor="bg-orange-100"
          icon={Copy}
        />
        <StatCard
          label="Too Long"
          value={stats.tooLong}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          icon={ArrowRightLeft}
        />
        <StatCard
          label="Too Short"
          value={stats.tooShort}
          color="text-blue-600"
          bgColor="bg-blue-100"
          icon={FileText}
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
                  placeholder="Search URLs or meta descriptions..."
                />
              </div>
            </div>

            {loading ? (
              <LoadingState message="Loading meta description issues..." />
            ) : issues.length === 0 ? (
              <EmptyState
                icon={AlignLeft}
                title="No meta description issues found"
                description="Great! All your meta descriptions are properly optimized."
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
                              {issue.length && (
                                <span className="text-xs text-slate-500">
                                  {issue.length} characters
                                </span>
                              )}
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

                            {issue.description && (
                              <div className="bg-slate-50 rounded px-3 py-2 mb-2">
                                <p className="text-sm text-slate-700">
                                  {issue.description}
                                </p>
                              </div>
                            )}

                            {!issue.description && issue.autoGenerated && (
                              <div className="bg-amber-50 border border-amber-200 rounded px-3 py-2 mb-2">
                                <div className="flex items-start gap-2">
                                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                                  <div className="flex-1">
                                    <p className="text-xs font-medium text-amber-900 mb-1">
                                      Auto-Generated Preview (from page content):
                                    </p>
                                    <p className="text-sm text-amber-800">
                                      {issue.autoGenerated}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}

                            <p className="text-xs text-slate-600">{getIssueDescription(issue)}</p>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <span className="text-xs text-slate-500">
                              {getRelativeTime(issue.discoveredAt)}
                            </span>
                            {(issue.description || issue.duplicateUrls?.length) && (
                              <button
                                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                                onClick={() => {
                                  setExpandedIssue(
                                    expandedIssue === issue.id ? null : issue.id
                                  );
                                }}
                              >
                                {expandedIssue === issue.id ? 'Hide Preview' : 'Show Preview'}
                              </button>
                            )}
                          </div>
                        </div>

                        {expandedIssue === issue.id && (
                          <div className="pt-4 border-t border-slate-200">
                            {issue.description && (
                              <div className="mb-4">
                                <h4 className="text-sm font-semibold text-slate-900 mb-3">
                                  Search Engine Preview:
                                </h4>
                                <SerpPreview
                                  url={issue.url}
                                  title="Example Page Title - Your Brand"
                                  description={issue.description}
                                  highlightTruncation={issue.length ? issue.length > 160 : false}
                                />
                              </div>
                            )}

                            {issue.duplicateUrls && issue.duplicateUrls.length > 0 && (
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
                            )}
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
          <h2 className="text-lg font-bold text-slate-900 mb-4">Meta Description Best Practices</h2>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-red-900 mb-2">Missing Meta Descriptions</h3>
                  <p className="text-sm text-red-800 mb-2">
                    Pages without meta descriptions leave it up to search engines to generate snippets from your
                    content. This often results in less compelling or even misleading descriptions in search results.
                  </p>
                  <p className="text-sm text-red-800 font-semibold">
                    Always add a unique, descriptive meta description to every important page.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Copy className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-orange-900 mb-2">Duplicate Meta Descriptions</h3>
                  <p className="text-sm text-orange-800 mb-2">
                    Using the same meta description across multiple pages makes it harder for users to distinguish
                    between pages in search results. Each page should have a unique description that accurately
                    reflects its specific content.
                  </p>
                  <p className="text-sm text-orange-800 font-semibold">
                    Write unique descriptions for each page, highlighting what makes that page different.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <ArrowRightLeft className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-900 mb-2">Too Long Meta Descriptions</h3>
                  <div className="text-sm text-yellow-800 space-y-2">
                    <p>
                      Google typically displays about 155-160 characters of a meta description in search results.
                      Longer descriptions get truncated with "..." at the end, potentially cutting off important
                      information or calls-to-action.
                    </p>
                    <p className="font-semibold">
                      Recommendation: Keep meta descriptions between 120-160 characters for optimal display.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-blue-900 mb-2">Too Short Meta Descriptions</h3>
                  <div className="text-sm text-blue-800 space-y-2">
                    <p>
                      Meta descriptions under 120 characters don't take full advantage of the space available in
                      search results. They may appear incomplete or fail to provide enough context to entice users
                      to click.
                    </p>
                    <p className="font-semibold">
                      Recommendation: Aim for at least 120 characters to maximize your SERP real estate.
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
                  <h3 className="text-sm font-semibold text-green-900 mb-2">Optimal Meta Description Guidelines</h3>
                  <div className="text-sm text-green-800 space-y-2">
                    <p>Follow these best practices for effective meta descriptions:</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>Keep length between 120-160 characters</li>
                      <li>Make each description unique across your site</li>
                      <li>Include relevant keywords naturally</li>
                      <li>Write compelling copy that encourages clicks</li>
                      <li>Accurately summarize the page content</li>
                      <li>Include a clear call-to-action when appropriate</li>
                      <li>Match the tone and style of your page content</li>
                    </ul>
                    <p className="mt-2 font-semibold">
                      Remember: Meta descriptions don't directly impact rankings, but they significantly affect
                      click-through rates from search results.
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
