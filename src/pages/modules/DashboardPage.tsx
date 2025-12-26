import { useEffect, useState } from 'react';
import {
  BarChart3,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Clock,
  RefreshCw,
  TrendingUpIcon,
} from 'lucide-react';
import * as Icons from 'lucide-react';
import {
  getDashboardStats,
  getIssueCategoryStats,
  getTopIssues,
  getRecentScans,
  getIssuesTrend,
  DashboardStats,
  IssueCategoryStat,
  TopIssue,
  RecentScan,
  IssuesTrendData,
} from '../../services/dashboardService';
import { getHealthScoreColor, formatDate, getRelativeTime } from '../../types';
import { Card, Badge, LoadingState } from '../../components/ui';
import IssuesTrendChart from '../../components/charts/IssuesTrendChart';
import HealthScoreTrendChart from '../../components/charts/HealthScoreTrendChart';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [categoryStats, setCategoryStats] = useState<IssueCategoryStat[]>([]);
  const [topIssues, setTopIssues] = useState<TopIssue[]>([]);
  const [recentScans, setRecentScans] = useState<RecentScan[]>([]);
  const [trendData, setTrendData] = useState<IssuesTrendData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = async () => {
    try {
      const [statsData, categoryData, topIssuesData, scansData, trendDataResult] = await Promise.all([
        getDashboardStats(),
        getIssueCategoryStats(),
        getTopIssues(5),
        getRecentScans(5),
        getIssuesTrend(10),
      ]);

      setStats(statsData);
      setCategoryStats(categoryData);
      setTopIssues(topIssuesData);
      setRecentScans(scansData);
      setTrendData(trendDataResult);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
  };

  if (loading) {
    return <LoadingState message="Loading dashboard data..." />;
  }

  if (!stats?.hasScans) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-3 rounded-xl">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
              <p className="text-sm text-slate-600">Overview of your website SEO health</p>
            </div>
          </div>
        </div>

        <Card>
          <div className="text-center py-12">
            <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Scans Yet</h3>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">
              Start monitoring your website by creating a site and running your first scan.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const healthScoreColor = getHealthScoreColor(stats.healthScore);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-3 rounded-xl">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-600">Overview of your website SEO health</p>
          </div>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span className="text-sm font-medium">Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">Site Health Score</p>
              <p className={`text-3xl font-bold ${healthScoreColor.text}`}>{stats.healthScore}</p>
              <p className={`text-xs mt-1 ${healthScoreColor.text}`}>{healthScoreColor.label}</p>
            </div>
            <div className={`${healthScoreColor.bg} p-3 rounded-lg`}>
              <BarChart3 className={`w-5 h-5 ${healthScoreColor.text}`} />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">Critical Issues</p>
              <p className="text-3xl font-bold text-red-600">{stats.criticalIssues}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">Warnings</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.warnings}</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">Healthy Pages</p>
              <p className="text-3xl font-bold text-green-600">{stats.healthyPages}</p>
              <p className="text-xs text-slate-500 mt-1">of {stats.totalPages} total</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </Card>
      </div>

      {trendData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUpIcon className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">Issues Trend</h2>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              Track how your critical issues, warnings, and total issues change over time
            </p>
            <IssuesTrendChart data={trendData} />
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-green-600" />
              <h2 className="text-lg font-bold text-slate-900">Health Score Trend</h2>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              Monitor your overall site health score improvements
            </p>
            <HealthScoreTrendChart data={trendData} />
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Issues by Category</h2>
          <div className="space-y-3">
            {categoryStats.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <p>No issues detected</p>
              </div>
            ) : (
              categoryStats.map((item, index) => {
                const IconComponent = Icons[item.icon as keyof typeof Icons] as any;
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {IconComponent && <IconComponent className={`w-5 h-5 ${item.color}`} />}
                      <span className="text-sm font-medium text-slate-700">{item.category}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-slate-900">{item.count}</span>
                      {item.trend === 'up' && <TrendingUp className="w-4 h-4 text-red-500" />}
                      {item.trend === 'down' && <TrendingDown className="w-4 h-4 text-green-500" />}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {recentScans.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <p>No recent scans</p>
              </div>
            ) : (
              recentScans.map((scan) => (
                <div
                  key={scan.id}
                  className="flex items-start justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-slate-900">{scan.siteName}</p>
                      {scan.status === 'completed' && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                          Completed
                        </span>
                      )}
                      {scan.status === 'running' && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                          Running
                        </span>
                      )}
                      {scan.status === 'failed' && (
                        <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">
                          Failed
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {getRelativeTime(scan.startedAt)}
                      </span>
                      <span>{scan.totalUrls} pages</span>
                      <span>{scan.totalIssues} issues</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-lg font-bold ${
                        getHealthScoreColor(scan.healthScore).text
                      }`}
                    >
                      {scan.healthScore}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Top Issues to Fix</h2>
          {stats.lastScanDate && (
            <p className="text-sm text-slate-500">Last scan: {formatDate(stats.lastScanDate)}</p>
          )}
        </div>

        {topIssues.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
            <p className="font-medium">No critical issues found</p>
            <p className="text-sm mt-1">Your website is in great shape!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {topIssues.map((issue) => (
              <div
                key={issue.id}
                className="flex items-start gap-4 p-4 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors"
              >
                <Badge severity={issue.severity} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-1">
                    <p className="text-sm font-medium text-slate-900">{issue.issueType}</p>
                    <span className="text-xs text-slate-500 whitespace-nowrap">
                      {issue.category}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 truncate">{issue.url}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Detected {getRelativeTime(issue.detectedAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
