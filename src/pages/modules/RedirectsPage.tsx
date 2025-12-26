import { useEffect, useState } from 'react';
import { ArrowRightLeft, ExternalLink, Clock, ArrowRight } from 'lucide-react';
import {
  getRedirects,
  get301Redirects,
  get302Redirects,
  get307Redirects,
  get308Redirects,
  getRedirectStats,
  RedirectFilters,
} from '../../services/redirectsService';
import { RedirectIssue } from '../../types';
import {
  Card,
  Tabs,
  Tab,
  Table,
  Column,
  Pagination,
  FilterPanel,
  FilterGroup,
  FilterCheckbox,
  SearchInput,
  LoadingState,
  StatCard,
} from '../../components/ui';
import { formatDuration, getRelativeTime } from '../../types';

type TabType = 'all' | '301' | '302' | '307' | '308';

export default function RedirectsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [redirects, setRedirects] = useState<RedirectIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [sortBy, setSortBy] = useState('detected_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<(301 | 302 | 307 | 308)[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    count301: 0,
    count302: 0,
    count307: 0,
    count308: 0,
    averageResponseTime: 0,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const filters: RedirectFilters = {
        searchQuery: searchQuery || undefined,
        redirectTypes: selectedTypes.length > 0 ? selectedTypes : undefined,
        sortBy,
        sortOrder,
      };

      let result;
      if (activeTab === '301') {
        result = await get301Redirects(filters, currentPage, pageSize);
      } else if (activeTab === '302') {
        result = await get302Redirects(filters, currentPage, pageSize);
      } else if (activeTab === '307') {
        result = await get307Redirects(filters, currentPage, pageSize);
      } else if (activeTab === '308') {
        result = await get308Redirects(filters, currentPage, pageSize);
      } else {
        result = await getRedirects(filters, currentPage, pageSize);
      }

      setRedirects(result.data);
      setTotalItems(result.total);
      setTotalPages(result.totalPages);

      const statsData = await getRedirectStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading redirects:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, currentPage, pageSize, sortBy, sortOrder, searchQuery, selectedTypes]);

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortOrder('desc');
    }
  };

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
    setSelectedTypes([]);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTypes([]);
    setCurrentPage(1);
  };

  const toggleRedirectType = (type: 301 | 302 | 307 | 308) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
    setCurrentPage(1);
  };

  const getRedirectTypeBadge = (type: 301 | 302 | 307 | 308) => {
    const badges = {
      301: { bg: 'bg-green-100', text: 'text-green-700', label: '301 Permanent' },
      302: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: '302 Temporary' },
      307: { bg: 'bg-orange-100', text: 'text-orange-700', label: '307 Temporary' },
      308: { bg: 'bg-blue-100', text: 'text-blue-700', label: '308 Permanent' },
    };
    const badge = badges[type];
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  const tabs: Tab[] = [
    { id: 'all', label: 'All Redirects', count: stats.total },
    { id: '301', label: '301 Permanent', count: stats.count301 },
    { id: '302', label: '302 Temporary', count: stats.count302 },
    { id: '307', label: '307 Temporary', count: stats.count307 },
    { id: '308', label: '308 Permanent', count: stats.count308 },
  ];

  const columns: Column<RedirectIssue>[] = [
    {
      key: 'redirectType',
      label: 'Type',
      sortable: true,
      width: 'w-36',
      render: (item) => getRedirectTypeBadge(item.redirectType),
    },
    {
      key: 'url',
      label: 'Source URL',
      sortable: true,
      render: (item) => (
        <div className="max-w-md">
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-2 break-all"
          >
            <span className="line-clamp-2">{item.url}</span>
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
          </a>
        </div>
      ),
    },
    {
      key: 'targetUrl',
      label: 'Target URL',
      render: (item) => (
        <div className="max-w-md flex items-center gap-2">
          <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <a
            href={item.targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-2 break-all"
          >
            <span className="line-clamp-2">{item.targetUrl}</span>
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
          </a>
        </div>
      ),
    },
    {
      key: 'responseTime',
      label: 'Response Time',
      sortable: true,
      width: 'w-32',
      render: (item) => (
        <div className="flex items-center gap-1 text-slate-600">
          <Clock className="w-4 h-4" />
          <span>{formatDuration(item.responseTime)}</span>
        </div>
      ),
    },
    {
      key: 'discoveredAt',
      label: 'Discovered',
      sortable: true,
      width: 'w-40',
      render: (item) => (
        <span className="text-sm text-slate-600">{getRelativeTime(item.discoveredAt)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-blue-100 p-3 rounded-xl">
          <ArrowRightLeft className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Redirects</h1>
          <p className="text-sm text-slate-600">Monitor 3xx redirects and response times</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="301 Permanent"
          value={stats.count301}
          color="text-green-600"
          bgColor="bg-green-100"
          icon={ArrowRightLeft}
        />
        <StatCard
          label="302 Temporary"
          value={stats.count302}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          icon={ArrowRightLeft}
        />
        <StatCard
          label="307/308 Redirects"
          value={stats.count307 + stats.count308}
          color="text-blue-600"
          bgColor="bg-blue-100"
          icon={ArrowRightLeft}
        />
        <StatCard
          label="Avg Response Time"
          value={formatDuration(stats.averageResponseTime)}
          color="text-slate-600"
          bgColor="bg-slate-100"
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
                  placeholder="Search source or target URLs..."
                />
              </div>
            </div>

            {activeTab === 'all' && (
              <FilterPanel onClear={clearFilters}>
                <FilterGroup label="Redirect Type">
                  <div className="space-y-2">
                    <FilterCheckbox
                      label="301 Permanent"
                      checked={selectedTypes.includes(301)}
                      onChange={() => toggleRedirectType(301)}
                    />
                    <FilterCheckbox
                      label="302 Temporary"
                      checked={selectedTypes.includes(302)}
                      onChange={() => toggleRedirectType(302)}
                    />
                    <FilterCheckbox
                      label="307 Temporary Redirect"
                      checked={selectedTypes.includes(307)}
                      onChange={() => toggleRedirectType(307)}
                    />
                    <FilterCheckbox
                      label="308 Permanent Redirect"
                      checked={selectedTypes.includes(308)}
                      onChange={() => toggleRedirectType(308)}
                    />
                  </div>
                </FilterGroup>
              </FilterPanel>
            )}

            {loading ? (
              <LoadingState message="Loading redirects..." />
            ) : (
              <>
                <Table
                  columns={columns}
                  data={redirects}
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={handleSort}
                  emptyMessage="No redirects found"
                />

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

      {redirects.length > 0 && (
        <Card>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Redirect Types Explanation</h2>
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-green-100 text-green-700">
                  301 Permanent
                </span>
                <span className="text-sm font-medium text-slate-900">Recommended for SEO</span>
              </div>
              <p className="text-sm text-slate-600">
                The requested resource has been permanently moved to a new URL. Search engines transfer link equity to the new URL.
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-yellow-100 text-yellow-700">
                  302 Temporary
                </span>
                <span className="text-sm font-medium text-slate-900">Should be used sparingly</span>
              </div>
              <p className="text-sm text-slate-600">
                Indicates a temporary redirect. Search engines typically don't transfer link equity. Consider using 301 for permanent changes.
              </p>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-orange-100 text-orange-700">
                  307 Temporary
                </span>
                <span className="text-sm font-medium text-slate-900">HTTP/1.1 equivalent of 302</span>
              </div>
              <p className="text-sm text-slate-600">
                Similar to 302 but guarantees that the method and body will not be changed when redirected.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-100 text-blue-700">
                  308 Permanent
                </span>
                <span className="text-sm font-medium text-slate-900">HTTP/1.1 equivalent of 301</span>
              </div>
              <p className="text-sm text-slate-600">
                Similar to 301 but guarantees that the method and body will not be changed. Good for SEO like 301.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
