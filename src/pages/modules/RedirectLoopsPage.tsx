import { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCcw, ExternalLink, Clock, ArrowRight } from 'lucide-react';
import {
  getRedirectLoops,
  getTemporaryRedirects,
  getRedirectLoopStats,
  RedirectLoopFilters,
} from '../../services/redirectLoopsService';
import { RedirectLoop, RedirectIssue } from '../../types';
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
import { formatDuration, getRelativeTime, truncateUrl } from '../../types';
import RedirectLoopVisual from '../../components/RedirectLoopVisual';

type TabType = 'loops' | 'temporary';

export default function RedirectLoopsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('loops');
  const [loops, setLoops] = useState<RedirectLoop[]>([]);
  const [temporaryRedirects, setTemporaryRedirects] = useState<RedirectIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [sortBy, setSortBy] = useState('detected_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLoop, setSelectedLoop] = useState<RedirectLoop | null>(null);
  const [stats, setStats] = useState({
    totalLoops: 0,
    temporaryRedirects: 0,
    avgLoopSize: 0,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'loops') {
        const filters: RedirectLoopFilters = {
          searchQuery: searchQuery || undefined,
          sortBy,
          sortOrder,
        };
        const result = await getRedirectLoops(filters, currentPage, pageSize);
        setLoops(result.data);
        setTotalItems(result.total);
        setTotalPages(result.totalPages);
      } else {
        const filters = {
          searchQuery: searchQuery || undefined,
          sortBy,
          sortOrder,
        };
        const result = await getTemporaryRedirects(filters, currentPage, pageSize);
        setTemporaryRedirects(result.data);
        setTotalItems(result.total);
        setTotalPages(result.totalPages);
      }

      const statsData = await getRedirectLoopStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading redirect loops data:', error);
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
    setSelectedLoop(null);
  };

  const tabs: Tab[] = [
    { id: 'loops', label: 'Redirect Loops', count: stats.totalLoops },
    { id: 'temporary', label: 'Temporary Redirects (302)', count: stats.temporaryRedirects },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-red-100 p-3 rounded-xl">
          <RefreshCcw className="w-6 h-6 text-red-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Redirect Loops & Temporary Redirects</h1>
          <p className="text-sm text-slate-600">Detect infinite loops and temporary redirect issues</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          label="Redirect Loops"
          value={stats.totalLoops}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="302 Temporary Redirects"
          value={stats.temporaryRedirects}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          icon={RefreshCcw}
        />
        <StatCard
          label="Avg Loop Size"
          value={stats.avgLoopSize || 'N/A'}
          color="text-slate-600"
          bgColor="bg-slate-100"
          icon={RefreshCcw}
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
                  placeholder={activeTab === 'loops' ? 'Search URLs in loops...' : 'Search redirects...'}
                />
              </div>
            </div>

            {loading ? (
              <LoadingState message={activeTab === 'loops' ? 'Loading redirect loops...' : 'Loading temporary redirects...'} />
            ) : activeTab === 'loops' ? (
              loops.length === 0 ? (
                <EmptyState
                  icon={RefreshCcw}
                  title="No redirect loops found"
                  description="Excellent! Your website doesn't have any infinite redirect loops."
                />
              ) : (
                <>
                  <div className="space-y-4">
                    {loops.map((loop) => (
                      <Card
                        key={loop.id}
                        className="transition-all hover:shadow-md cursor-pointer border-2 border-red-200"
                        hover
                        onClick={() => setSelectedLoop(selectedLoop?.id === loop.id ? null : loop)}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 mb-2">
                                <Badge severity="critical" label="Critical Loop" />
                                <span className="text-sm font-semibold text-slate-900">
                                  {loop.loopUrls.length} URLs in infinite loop
                                </span>
                              </div>

                              <div className="flex items-center gap-2 mb-2">
                                <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                                <span className="text-xs text-slate-500">First URL in loop:</span>
                                <a
                                  href={loop.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <span className="truncate max-w-2xl">{truncateUrl(loop.url, 100)}</span>
                                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                </a>
                              </div>

                              <p className="text-xs text-red-700 font-medium">
                                This creates an infinite redirect cycle that breaks the user experience
                              </p>
                            </div>

                            <div className="flex flex-col items-end gap-2">
                              <span className="text-xs text-slate-500">
                                {getRelativeTime(loop.discoveredAt)}
                              </span>
                              <button
                                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedLoop(selectedLoop?.id === loop.id ? null : loop);
                                }}
                              >
                                {selectedLoop?.id === loop.id ? 'Hide Details' : 'Show Details'}
                              </button>
                            </div>
                          </div>

                          {selectedLoop?.id === loop.id && (
                            <div className="pt-4 border-t border-red-200">
                              <RedirectLoopVisual loopUrls={loop.loopUrls} />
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
              )
            ) : (
              temporaryRedirects.length === 0 ? (
                <EmptyState
                  icon={RefreshCcw}
                  title="No temporary redirects found"
                  description="Good! You don't have any 302 temporary redirects."
                />
              ) : (
                <>
                  <div className="space-y-4">
                    {temporaryRedirects.map((redirect) => (
                      <Card key={redirect.id} className="transition-all hover:shadow-md" hover>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-3">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-yellow-100 text-yellow-700">
                                302 Temporary
                              </span>
                              <span className="text-xs text-slate-500">
                                {getRelativeTime(redirect.discoveredAt)}
                              </span>
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-slate-500 min-w-16">From:</span>
                                <a
                                  href={redirect.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                                >
                                  <span className="line-clamp-1">{redirect.url}</span>
                                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                </a>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-xs text-slate-500 min-w-16">To:</span>
                                <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                <a
                                  href={redirect.targetUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-green-600 hover:text-green-800 hover:underline flex items-center gap-1"
                                >
                                  <span className="line-clamp-1">{redirect.targetUrl}</span>
                                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                </a>
                              </div>

                              <div className="flex items-center gap-2 text-xs text-slate-600">
                                <Clock className="w-3 h-3" />
                                <span>Response time: {formatDuration(redirect.responseTime)}</span>
                              </div>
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
              )
            )}
          </div>
        </Tabs>
      </Card>

      {activeTab === 'loops' && loops.length > 0 && (
        <Card>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Why Redirect Loops Are Critical</h2>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-red-900 mb-2">Complete User Experience Breakdown</h3>
                  <p className="text-sm text-red-800">
                    Redirect loops create infinite cycles where users can never reach the intended page.
                    Browsers will eventually show an error message like "This page isn't working" or "Too many redirects".
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <RefreshCcw className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-orange-900 mb-2">Search Engine Impact</h3>
                  <p className="text-sm text-orange-800">
                    Search engines cannot index pages caught in redirect loops. These pages will be dropped from the index,
                    resulting in complete loss of organic traffic. Any link equity pointing to these URLs is wasted.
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
                  <h3 className="text-sm font-semibold text-green-900 mb-2">How to Fix</h3>
                  <div className="text-sm text-green-800 space-y-2">
                    <p><strong>Step 1:</strong> Identify which redirect in the loop is incorrect</p>
                    <p><strong>Step 2:</strong> Either remove the problematic redirect or redirect to a different URL</p>
                    <p><strong>Step 3:</strong> Test thoroughly to ensure the loop is broken</p>
                    <p className="mt-2 font-semibold">
                      Even fixing just one redirect in the loop will break the cycle and restore functionality.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'temporary' && temporaryRedirects.length > 0 && (
        <Card>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Why 302 Temporary Redirects Can Be Problematic</h2>
          <div className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <RefreshCcw className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-900 mb-2">Link Equity Is Not Transferred</h3>
                  <p className="text-sm text-yellow-800">
                    302 redirects signal to search engines that the redirect is temporary. As a result, search engines
                    typically do not transfer link equity (PageRank) to the destination URL. The original URL remains in the index.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-orange-900 mb-2">When Are 302s Appropriate?</h3>
                  <div className="text-sm text-orange-800 space-y-1">
                    <p>Use 302 redirects only for truly temporary situations:</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>A/B testing different page versions</li>
                      <li>Temporary maintenance pages</li>
                      <li>Seasonal content redirects</li>
                      <li>Short-term marketing campaigns</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-green-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                  301
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-green-900 mb-2">Recommendation: Use 301 for Permanent Changes</h3>
                  <div className="text-sm text-green-800 space-y-2">
                    <p>
                      If the redirect is permanent (most cases), change it to a 301 redirect. This will:
                    </p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>Transfer 90-99% of link equity to the new URL</li>
                      <li>Help search engines update their index faster</li>
                      <li>Improve the ranking potential of the destination page</li>
                      <li>Provide better long-term SEO value</li>
                    </ul>
                    <p className="mt-2 font-semibold">
                      Review each 302 redirect and convert to 301 if the change is permanent.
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
