import { useEffect, useState } from 'react';
import { AlertTriangle, ExternalLink, Clock, Link as LinkIcon } from 'lucide-react';
import {
  getHttpErrors,
  get404Errors,
  get5xxErrors,
  getHttpStatusStats,
  HttpStatusFilters,
} from '../../services/httpStatusService';
import { HttpStatusIssue } from '../../types';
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
  Badge,
  StatCard,
} from '../../components/ui';
import { formatDuration, getRelativeTime, truncateUrl } from '../../types';

type TabType = 'all' | '404' | '5xx';

export default function HttpStatusPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [errors, setErrors] = useState<HttpStatusIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [sortBy, setSortBy] = useState('detected_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusCodes, setSelectedStatusCodes] = useState<number[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    count404: 0,
    count5xx: 0,
    countOther: 0,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const filters: HttpStatusFilters = {
        searchQuery: searchQuery || undefined,
        statusCodes: selectedStatusCodes.length > 0 ? selectedStatusCodes : undefined,
        sortBy,
        sortOrder,
      };

      let result;
      if (activeTab === '404') {
        result = await get404Errors(filters, currentPage, pageSize);
      } else if (activeTab === '5xx') {
        result = await get5xxErrors(filters, currentPage, pageSize);
      } else {
        result = await getHttpErrors(filters, currentPage, pageSize);
      }

      setErrors(result.data);
      setTotalItems(result.total);
      setTotalPages(result.totalPages);

      const statsData = await getHttpStatusStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading HTTP errors:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, currentPage, pageSize, sortBy, sortOrder, searchQuery, selectedStatusCodes]);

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
    setSelectedStatusCodes([]);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedStatusCodes([]);
    setCurrentPage(1);
  };

  const toggleStatusCode = (code: number) => {
    setSelectedStatusCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
    setCurrentPage(1);
  };

  const tabs: Tab[] = [
    { id: 'all', label: 'All Errors', count: stats.total },
    { id: '404', label: '404 Not Found', count: stats.count404 },
    { id: '5xx', label: '5xx Server Errors', count: stats.count5xx },
  ];

  const columns: Column<HttpStatusIssue>[] = [
    {
      key: 'statusCode',
      label: 'Status',
      sortable: true,
      width: 'w-24',
      render: (item) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${
            item.statusCode >= 500
              ? 'bg-red-100 text-red-700'
              : item.statusCode === 404
              ? 'bg-orange-100 text-orange-700'
              : 'bg-yellow-100 text-yellow-700'
          }`}
        >
          {item.statusCode}
        </span>
      ),
    },
    {
      key: 'url',
      label: 'URL',
      sortable: true,
      render: (item) => (
        <div className="max-w-xl">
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
      key: 'sourceUrls',
      label: 'Source Links',
      width: 'w-32',
      render: (item) => {
        const sourceCount = item.sourceUrls?.length || 0;
        return (
          <div className="flex items-center gap-1 text-slate-600">
            <LinkIcon className="w-4 h-4" />
            <span className="font-medium">{sourceCount}</span>
            <span className="text-xs">
              {sourceCount === 1 ? 'link' : 'links'}
            </span>
          </div>
        );
      },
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
        <div className="bg-orange-100 p-3 rounded-xl">
          <AlertTriangle className="w-6 h-6 text-orange-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">HTTP Status Codes</h1>
          <p className="text-sm text-slate-600">Monitor 404, 5xx errors and other HTTP issues</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          label="404 Errors"
          value={stats.count404}
          color="text-orange-600"
          bgColor="bg-orange-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="5xx Server Errors"
          value={stats.count5xx}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Total Errors"
          value={stats.total}
          color="text-slate-600"
          bgColor="bg-slate-100"
          icon={AlertTriangle}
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

            {activeTab === 'all' && (
              <FilterPanel onClear={clearFilters}>
                <FilterGroup label="Status Code">
                  <div className="space-y-2">
                    <FilterCheckbox
                      label="404 Not Found"
                      checked={selectedStatusCodes.includes(404)}
                      onChange={() => toggleStatusCode(404)}
                    />
                    <FilterCheckbox
                      label="500 Internal Server Error"
                      checked={selectedStatusCodes.includes(500)}
                      onChange={() => toggleStatusCode(500)}
                    />
                    <FilterCheckbox
                      label="502 Bad Gateway"
                      checked={selectedStatusCodes.includes(502)}
                      onChange={() => toggleStatusCode(502)}
                    />
                    <FilterCheckbox
                      label="503 Service Unavailable"
                      checked={selectedStatusCodes.includes(503)}
                      onChange={() => toggleStatusCode(503)}
                    />
                    <FilterCheckbox
                      label="504 Gateway Timeout"
                      checked={selectedStatusCodes.includes(504)}
                      onChange={() => toggleStatusCode(504)}
                    />
                  </div>
                </FilterGroup>
              </FilterPanel>
            )}

            {loading ? (
              <LoadingState message="Loading HTTP errors..." />
            ) : (
              <>
                <Table
                  columns={columns}
                  data={errors}
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={handleSort}
                  emptyMessage="No HTTP errors found"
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

      {errors.length > 0 && (
        <Card>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Source Links Details</h2>
          <div className="space-y-6">
            {errors.slice(0, 5).map((error) => {
              if (!error.sourceUrls || error.sourceUrls.length === 0) {
                return null;
              }

              return (
                <div key={error.id} className="border-b border-slate-200 pb-6 last:border-0">
                  <div className="flex items-start gap-3 mb-3">
                    <Badge severity={error.statusCode >= 500 ? 'critical' : 'critical'} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-slate-900">
                          {error.statusCode}
                        </span>
                        <span className="text-slate-400">•</span>
                        <a
                          href={error.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline truncate flex-1"
                        >
                          {truncateUrl(error.url, 80)}
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="ml-16">
                    <h3 className="text-sm font-medium text-slate-700 mb-2">
                      Found on {error.sourceUrls.length}{' '}
                      {error.sourceUrls.length === 1 ? 'page' : 'pages'}:
                    </h3>
                    <div className="space-y-2">
                      {error.sourceUrls.slice(0, 3).map((sourceUrl, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 text-sm bg-slate-50 p-3 rounded-lg"
                        >
                          <LinkIcon className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <a
                              href={sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline break-all"
                            >
                              {sourceUrl}
                            </a>
                            {error.anchorTexts && error.anchorTexts[idx] && (
                              <div className="text-xs text-slate-500 mt-1">
                                Anchor text: "{error.anchorTexts[idx]}"
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                      {error.sourceUrls.length > 3 && (
                        <div className="text-xs text-slate-500 ml-6">
                          +{error.sourceUrls.length - 3} more sources
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
