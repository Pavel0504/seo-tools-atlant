import { useEffect, useState } from 'react';
import { FileText, AlertTriangle, Copy, ArrowRightLeft, ExternalLink } from 'lucide-react';
import {
  getTitleIssues,
  getMissingTitles,
  getDuplicateTitles,
  getLongTitles,
  getShortTitles,
  getTitleIssueStats,
  TitleIssueFilters,
} from '../../services/titleIssuesService';
import { TitleIssue } from '../../types';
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

export default function TitleIssuesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [issues, setIssues] = useState<TitleIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [sortBy, setSortBy] = useState('detected_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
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
      const filters: TitleIssueFilters = {
        searchQuery: searchQuery || undefined,
        sortBy,
        sortOrder,
      };

      let result;
      if (activeTab === 'missing') {
        result = await getMissingTitles(filters, currentPage, pageSize);
      } else if (activeTab === 'duplicate') {
        result = await getDuplicateTitles(filters, currentPage, pageSize);
      } else if (activeTab === 'long') {
        result = await getLongTitles(filters, currentPage, pageSize);
      } else if (activeTab === 'short') {
        result = await getShortTitles(filters, currentPage, pageSize);
      } else {
        result = await getTitleIssues(filters, currentPage, pageSize);
      }

      setIssues(result.data);
      setTotalItems(result.total);
      setTotalPages(result.totalPages);

      const statsData = await getTitleIssueStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading title issues:', error);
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
    { id: 'missing', label: 'Missing Titles', count: stats.missing },
    { id: 'duplicate', label: 'Duplicate Titles', count: stats.duplicate },
    { id: 'long', label: 'Too Long', count: stats.tooLong },
    { id: 'short', label: 'Too Short', count: stats.tooShort },
  ];

  const getIssueTypeLabel = (issue: TitleIssue): string => {
    if (!issue.title) return 'Missing Title';
    if (issue.duplicateUrls && issue.duplicateUrls.length > 0) return 'Duplicate Title';
    if (issue.length && issue.length > 60) return 'Too Long';
    if (issue.length && issue.length < 30) return 'Too Short';
    return 'Title Issue';
  };

  const getIssueDescription = (issue: TitleIssue): string => {
    if (!issue.title) {
      return 'This page is missing a title tag, which is critical for SEO and user experience.';
    }
    if (issue.duplicateUrls && issue.duplicateUrls.length > 0) {
      return `This title is duplicated on ${issue.duplicateUrls.length} other page${issue.duplicateUrls.length > 1 ? 's' : ''}.`;
    }
    if (issue.length && issue.length > 60) {
      return `Title is ${issue.length} characters. Google typically shows ~60 characters. The excess will be truncated.`;
    }
    if (issue.length && issue.length < 30) {
      return `Title is only ${issue.length} characters. Recommended minimum is 30 characters for better SEO.`;
    }
    return '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-blue-100 p-3 rounded-xl">
          <FileText className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Title Issues</h1>
          <p className="text-sm text-slate-600">Track missing, duplicate, long and short titles</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Missing Titles"
          value={stats.missing}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Duplicate Titles"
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
                  placeholder="Search URLs or titles..."
                />
              </div>
            </div>

            {loading ? (
              <LoadingState message="Loading title issues..." />
            ) : issues.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No title issues found"
                description="Great! All your page titles are properly optimized."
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

                            {issue.title && (
                              <div className="bg-slate-50 rounded px-3 py-2 mb-2">
                                <p className="text-sm text-slate-700 font-medium">
                                  {issue.title}
                                </p>
                              </div>
                            )}

                            <p className="text-xs text-slate-600">{getIssueDescription(issue)}</p>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <span className="text-xs text-slate-500">
                              {getRelativeTime(issue.discoveredAt)}
                            </span>
                            {(issue.title || issue.duplicateUrls?.length) && (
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
                            {issue.title && (
                              <div className="mb-4">
                                <h4 className="text-sm font-semibold text-slate-900 mb-3">
                                  Search Engine Preview:
                                </h4>
                                <SerpPreview
                                  url={issue.url}
                                  title={issue.title}
                                  description="This is how your title appears in Google search results. Make sure it's compelling and within the optimal length."
                                  highlightTruncation={issue.length ? issue.length > 60 : false}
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
          <h2 className="text-lg font-bold text-slate-900 mb-4">Title Tag Best Practices</h2>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-red-900 mb-2">Missing Titles</h3>
                  <p className="text-sm text-red-800">
                    Pages without title tags are a critical SEO issue. Search engines cannot properly
                    index these pages, and they appear as "Untitled" in search results. Always add a
                    unique, descriptive title to every page.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Copy className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-orange-900 mb-2">Duplicate Titles</h3>
                  <p className="text-sm text-orange-800">
                    Multiple pages with the same title confuse search engines and users. Each page should
                    have a unique title that accurately describes its content. This helps search engines
                    understand your site structure and improves click-through rates.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <ArrowRightLeft className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-900 mb-2">Too Long Titles</h3>
                  <div className="text-sm text-yellow-800 space-y-2">
                    <p>
                      Google typically displays about 60 characters (580 pixels) of a title tag in search results.
                      Longer titles get truncated with "..." at the end.
                    </p>
                    <p className="font-semibold">
                      Recommendation: Keep titles between 50-60 characters for optimal display.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-blue-900 mb-2">Too Short Titles</h3>
                  <div className="text-sm text-blue-800 space-y-2">
                    <p>
                      Titles under 30 characters are too short to effectively describe your page content.
                      They miss opportunities for relevant keywords and fail to entice users to click.
                    </p>
                    <p className="font-semibold">
                      Recommendation: Aim for at least 30 characters to provide meaningful context.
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
                  <h3 className="text-sm font-semibold text-green-900 mb-2">Optimal Title Structure</h3>
                  <div className="text-sm text-green-800 space-y-2">
                    <p>Follow this formula for effective titles:</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>Primary Keyword - Secondary Keyword | Brand Name</li>
                      <li>Keep it between 50-60 characters</li>
                      <li>Make each title unique across your site</li>
                      <li>Front-load important keywords</li>
                      <li>Write for humans first, search engines second</li>
                    </ul>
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
