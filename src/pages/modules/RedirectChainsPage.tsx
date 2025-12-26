import { useEffect, useState } from 'react';
import { ArrowRightLeft, TrendingUp, Clock, AlertTriangle, ExternalLink } from 'lucide-react';
import {
  getRedirectChains,
  getLongChains,
  getMediumChains,
  getRedirectChainStats,
  RedirectChainFilters,
} from '../../services/redirectChainsService';
import { RedirectChain } from '../../types';
import {
  Card,
  Tabs,
  Tab,
  Pagination,
  FilterPanel,
  FilterGroup,
  SearchInput,
  LoadingState,
  StatCard,
  Badge,
  EmptyState,
} from '../../components/ui';
import { formatDuration, getRelativeTime, truncateUrl } from '../../types';
import RedirectChainVisual from '../../components/RedirectChainVisual';

type TabType = 'all' | 'long' | 'medium';

export default function RedirectChainsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [chains, setChains] = useState<RedirectChain[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [sortBy, setSortBy] = useState('chain_length');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChain, setSelectedChain] = useState<RedirectChain | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    longChains: 0,
    mediumChains: 0,
    averageSteps: 0,
    averageResponseTime: 0,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const filters: RedirectChainFilters = {
        searchQuery: searchQuery || undefined,
        sortBy,
        sortOrder,
      };

      let result;
      if (activeTab === 'long') {
        result = await getLongChains(filters, currentPage, pageSize);
      } else if (activeTab === 'medium') {
        result = await getMediumChains(filters, currentPage, pageSize);
      } else {
        result = await getRedirectChains(filters, currentPage, pageSize);
      }

      setChains(result.data);
      setTotalItems(result.total);
      setTotalPages(result.totalPages);

      const statsData = await getRedirectChainStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading redirect chains:', error);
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
    setSelectedChain(null);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setCurrentPage(1);
  };

  const tabs: Tab[] = [
    { id: 'all', label: 'All Chains', count: stats.total },
    { id: 'long', label: 'Long Chains (4+ steps)', count: stats.longChains },
    { id: 'medium', label: 'Medium Chains (3 steps)', count: stats.mediumChains },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-purple-100 p-3 rounded-xl">
          <ArrowRightLeft className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Redirect Chains</h1>
          <p className="text-sm text-slate-600">Monitor redirect sequences that impact performance and SEO</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Chains"
          value={stats.total}
          color="text-slate-600"
          bgColor="bg-slate-100"
          icon={ArrowRightLeft}
        />
        <StatCard
          label="Long Chains (4+)"
          value={stats.longChains}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Average Steps"
          value={stats.averageSteps}
          color="text-orange-600"
          bgColor="bg-orange-100"
          icon={TrendingUp}
        />
        <StatCard
          label="Avg Response Time"
          value={formatDuration(stats.averageResponseTime)}
          color="text-blue-600"
          bgColor="bg-blue-100"
          icon={Clock}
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
                  placeholder="Search URLs in chains..."
                />
              </div>
            </div>

            {activeTab === 'all' && (
              <FilterPanel onClear={clearFilters}>
                <FilterGroup label="Sort Options">
                  <select
                    value={`${sortBy}-${sortOrder}`}
                    onChange={(e) => {
                      const [newSortBy, newSortOrder] = e.target.value.split('-');
                      setSortBy(newSortBy);
                      setSortOrder(newSortOrder as 'asc' | 'desc');
                      setCurrentPage(1);
                    }}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="chain_length-desc">Most Steps First</option>
                    <option value="chain_length-asc">Fewest Steps First</option>
                    <option value="total_response_time-desc">Slowest First</option>
                    <option value="total_response_time-asc">Fastest First</option>
                    <option value="detected_at-desc">Newest First</option>
                    <option value="detected_at-asc">Oldest First</option>
                  </select>
                </FilterGroup>
              </FilterPanel>
            )}

            {loading ? (
              <LoadingState message="Loading redirect chains..." />
            ) : chains.length === 0 ? (
              <EmptyState
                icon={ArrowRightLeft}
                title="No redirect chains found"
                description="Great! Your website doesn't have problematic redirect chains."
              />
            ) : (
              <>
                <div className="space-y-4">
                  {chains.map((chain) => (
                    <Card
                      key={chain.id}
                      className="transition-all hover:shadow-md cursor-pointer"
                      hover
                      onClick={() => setSelectedChain(selectedChain?.id === chain.id ? null : chain)}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2">
                              <Badge severity={chain.severity} />
                              <span className="text-sm font-semibold text-slate-900">
                                {chain.totalSteps} redirects in chain
                              </span>
                              <span className="text-xs text-slate-500">
                                {formatDuration(chain.totalResponseTime)} total
                              </span>
                            </div>

                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs text-slate-500">Starting URL:</span>
                              <a
                                href={chain.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="truncate max-w-2xl">{truncateUrl(chain.url, 100)}</span>
                                <ExternalLink className="w-3 h-3 flex-shrink-0" />
                              </a>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-500">Final URL:</span>
                              <a
                                href={chain.chain[chain.chain.length - 1]}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-green-600 hover:text-green-800 hover:underline flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="truncate max-w-2xl">
                                  {truncateUrl(chain.chain[chain.chain.length - 1], 100)}
                                </span>
                                <ExternalLink className="w-3 h-3 flex-shrink-0" />
                              </a>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <span className="text-xs text-slate-500">
                              {getRelativeTime(chain.discoveredAt)}
                            </span>
                            <button
                              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedChain(selectedChain?.id === chain.id ? null : chain);
                              }}
                            >
                              {selectedChain?.id === chain.id ? 'Hide Details' : 'Show Details'}
                            </button>
                          </div>
                        </div>

                        {selectedChain?.id === chain.id && (
                          <div className="pt-4 border-t border-slate-200">
                            <RedirectChainVisual
                              chain={chain.chain}
                              totalResponseTime={chain.totalResponseTime}
                            />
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

      {chains.length > 0 && (
        <Card>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Why Redirect Chains Are Problematic</h2>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-red-900 mb-2">SEO Impact</h3>
                  <p className="text-sm text-red-800">
                    Each redirect in a chain dilutes link equity (PageRank). Search engines may not follow long chains,
                    resulting in the final page not being indexed properly or losing ranking power.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-orange-900 mb-2">Performance Impact</h3>
                  <p className="text-sm text-orange-800">
                    Every redirect adds HTTP roundtrips and latency. Multiple redirects significantly slow down page load time,
                    negatively affecting user experience and Core Web Vitals scores.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-green-900 mb-2">Recommended Solution</h3>
                  <p className="text-sm text-green-800 mb-2">
                    Replace redirect chains with direct redirects from the starting URL to the final destination:
                  </p>
                  <div className="text-xs text-green-800 space-y-1 ml-4">
                    <p className="line-through">❌ A → B → C → D (3 redirects, ~450ms)</p>
                    <p>✅ A → D (1 redirect, ~150ms)</p>
                  </div>
                  <p className="text-sm text-green-800 mt-2">
                    This preserves more link equity, improves page speed, and provides a better user experience.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
