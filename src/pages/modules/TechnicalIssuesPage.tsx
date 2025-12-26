import { useState } from 'react';
import { Settings, AlertTriangle, Clock, Shield, AlertCircle, ExternalLink, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import { Card, Tabs, Tab, Badge, StatCard, EmptyState } from '../../components/ui';
import { getRelativeTime, truncateUrl, formatDuration } from '../../types';

interface TechnicalIssue {
  id: string;
  url: string;
  issueType: 'slow_page' | 'http_page' | 'ssl_issue' | 'mixed_content';
  loadTime?: number;
  sslExpiry?: Date;
  sslIssuer?: string;
  mixedContentUrls?: string[];
  errorMessage: string;
  discoveredAt: Date;
  severity: 'critical' | 'warning' | 'info';
}

const testIssues: TechnicalIssue[] = [
  {
    id: '1',
    url: 'https://atlantpro24.ru/products/category/washing-machines',
    issueType: 'slow_page',
    loadTime: 4500,
    errorMessage: 'Page load time exceeds 3 seconds',
    discoveredAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '2',
    url: 'http://atlantpro24.ru/old-page',
    issueType: 'http_page',
    errorMessage: 'Page served over HTTP instead of HTTPS',
    discoveredAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '3',
    url: 'https://atlantpro24.ru/checkout',
    issueType: 'mixed_content',
    mixedContentUrls: [
      'http://cdn.example.com/script.js',
      'http://images.example.com/logo.png',
      'http://analytics.example.com/tracker.js'
    ],
    errorMessage: 'Page contains mixed content (HTTPS page loading HTTP resources)',
    discoveredAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '4',
    url: 'https://atlantpro24.ru/products',
    issueType: 'slow_page',
    loadTime: 3800,
    errorMessage: 'Slow page load affecting user experience',
    discoveredAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '5',
    url: 'https://atlantpro24.ru/api/endpoint',
    issueType: 'ssl_issue',
    sslExpiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    sslIssuer: 'Let\'s Encrypt',
    errorMessage: 'SSL certificate expires in 7 days',
    discoveredAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '6',
    url: 'http://atlantpro24.ru/blog/article',
    issueType: 'http_page',
    errorMessage: 'Insecure HTTP connection',
    discoveredAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '7',
    url: 'https://atlantpro24.ru/catalog/filters',
    issueType: 'slow_page',
    loadTime: 5200,
    errorMessage: 'Page load time significantly impacts Core Web Vitals',
    discoveredAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '8',
    url: 'https://atlantpro24.ru/user/profile',
    issueType: 'mixed_content',
    mixedContentUrls: [
      'http://fonts.example.com/font.woff2',
      'http://cdn.example.com/styles.css'
    ],
    errorMessage: 'Mixed content warning in browser console',
    discoveredAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '9',
    url: 'http://atlantpro24.ru/contact',
    issueType: 'http_page',
    errorMessage: 'Contact form submitted over insecure connection',
    discoveredAt: new Date(Date.now() - 10 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '10',
    url: 'https://atlantpro24.ru/search/results',
    issueType: 'slow_page',
    loadTime: 3500,
    errorMessage: 'Search results page loads slowly',
    discoveredAt: new Date(Date.now() - 7 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '11',
    url: 'https://atlantpro24.ru/payment/gateway',
    issueType: 'ssl_issue',
    sslExpiry: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    sslIssuer: 'DigiCert',
    errorMessage: 'SSL certificate expires in 3 days - critical renewal needed',
    discoveredAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '12',
    url: 'https://atlantpro24.ru/images/gallery',
    issueType: 'mixed_content',
    mixedContentUrls: [
      'http://images.cdn.com/photo1.jpg',
      'http://images.cdn.com/photo2.jpg',
      'http://images.cdn.com/photo3.jpg',
      'http://images.cdn.com/photo4.jpg'
    ],
    errorMessage: 'Multiple images loaded over HTTP',
    discoveredAt: new Date(Date.now() - 9 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '13',
    url: 'http://atlantpro24.ru/account/login',
    issueType: 'http_page',
    errorMessage: 'Login page served over HTTP - security risk',
    discoveredAt: new Date(Date.now() - 11 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '14',
    url: 'https://atlantpro24.ru/category/large-appliances',
    issueType: 'slow_page',
    loadTime: 4200,
    errorMessage: 'LCP (Largest Contentful Paint) exceeds 4 seconds',
    discoveredAt: new Date(Date.now() - 14 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '15',
    url: 'https://atlantpro24.ru/subdomain',
    issueType: 'ssl_issue',
    sslExpiry: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    sslIssuer: 'Let\'s Encrypt',
    errorMessage: 'SSL certificate valid but from different issuer than main domain',
    discoveredAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    severity: 'info'
  }
];

const stats = {
  total: 15,
  slowPages: 5,
  httpPages: 4,
  sslIssues: 3,
  mixedContent: 3
};

type TabType = 'all' | 'slow' | 'http' | 'ssl' | 'mixed';

export default function TechnicalIssuesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIssue, setExpandedIssue] = useState<string | null>(null);

  const filteredIssues = testIssues.filter((issue) => {
    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'slow' && issue.issueType === 'slow_page') ||
      (activeTab === 'http' && issue.issueType === 'http_page') ||
      (activeTab === 'ssl' && issue.issueType === 'ssl_issue') ||
      (activeTab === 'mixed' && issue.issueType === 'mixed_content');

    const matchesSearch =
      !searchQuery ||
      issue.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.errorMessage.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const tabs: Tab[] = [
    { id: 'all', label: 'All Issues', count: stats.total },
    { id: 'slow', label: 'Slow Pages', count: stats.slowPages },
    { id: 'http', label: 'HTTP Pages', count: stats.httpPages },
    { id: 'ssl', label: 'SSL Issues', count: stats.sslIssues },
    { id: 'mixed', label: 'Mixed Content', count: stats.mixedContent }
  ];

  const getIssueIcon = (issueType: string) => {
    switch (issueType) {
      case 'slow_page':
        return Clock;
      case 'http_page':
        return AlertCircle;
      case 'ssl_issue':
        return Shield;
      case 'mixed_content':
        return AlertTriangle;
      default:
        return Settings;
    }
  };

  const getIssueTypeLabel = (issueType: string) => {
    switch (issueType) {
      case 'slow_page':
        return 'Slow Page Load';
      case 'http_page':
        return 'HTTP (Not HTTPS)';
      case 'ssl_issue':
        return 'SSL Certificate Issue';
      case 'mixed_content':
        return 'Mixed Content';
      default:
        return 'Technical Issue';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-slate-100 p-3 rounded-xl">
          <Settings className="w-6 h-6 text-slate-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Technical Issues</h1>
          <p className="text-sm text-slate-600">Monitor page speed, HTTPS and SSL issues</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Slow Pages"
          value={stats.slowPages}
          color="text-orange-600"
          bgColor="bg-orange-100"
          icon={Clock}
        />
        <StatCard
          label="HTTP Pages"
          value={stats.httpPages}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertCircle}
        />
        <StatCard
          label="SSL Issues"
          value={stats.sslIssues}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          icon={Shield}
        />
        <StatCard
          label="Mixed Content"
          value={stats.mixedContent}
          color="text-blue-600"
          bgColor="bg-blue-100"
          icon={AlertTriangle}
        />
      </div>

      <Card>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={(id) => setActiveTab(id as TabType)}>
          <div className="space-y-4">
            <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-4 py-3">
              <Settings className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by URL or error message..."
                className="flex-1 bg-transparent outline-none text-sm text-slate-900 placeholder-slate-500"
              />
            </div>

            {filteredIssues.length === 0 ? (
              <EmptyState
                icon={Settings}
                title="No technical issues found"
                description="All your technical SEO aspects are in good shape."
              />
            ) : (
              <div className="space-y-4">
                {filteredIssues.map((issue) => {
                  const IssueIcon = getIssueIcon(issue.issueType);
                  const isExpanded = expandedIssue === issue.id;

                  return (
                    <Card
                      key={issue.id}
                      className="transition-all hover:shadow-md cursor-pointer"
                      hover
                      onClick={() => setExpandedIssue(isExpanded ? null : issue.id)}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <Badge severity={issue.severity} />
                              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                                <IssueIcon className="w-3.5 h-3.5" />
                                <span className="text-xs font-medium">{getIssueTypeLabel(issue.issueType)}</span>
                              </div>
                              {issue.loadTime && (
                                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-100 text-orange-700">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span className="text-xs font-medium">{formatDuration(issue.loadTime)}</span>
                                </div>
                              )}
                              <span className="text-xs text-slate-500">{getRelativeTime(issue.discoveredAt)}</span>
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

                            <div className="flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                              <p className="text-sm text-slate-700">{issue.errorMessage}</p>
                            </div>

                            {issue.sslExpiry && (
                              <div className="bg-yellow-50 border border-yellow-200 rounded px-3 py-2 mt-2">
                                <p className="text-xs font-medium text-yellow-900 mb-1">SSL Certificate:</p>
                                <p className="text-xs text-yellow-800">
                                  Expires: {issue.sslExpiry.toLocaleDateString()} ({Math.ceil((issue.sslExpiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days)
                                </p>
                                {issue.sslIssuer && (
                                  <p className="text-xs text-yellow-800">Issuer: {issue.sslIssuer}</p>
                                )}
                              </div>
                            )}

                            {issue.mixedContentUrls && issue.mixedContentUrls.length > 0 && !isExpanded && (
                              <div className="bg-blue-50 border border-blue-200 rounded px-3 py-2 mt-2">
                                <p className="text-xs font-medium text-blue-900">
                                  {issue.mixedContentUrls.length} insecure resource{issue.mixedContentUrls.length > 1 ? 's' : ''} detected
                                </p>
                              </div>
                            )}
                          </div>

                          <button
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedIssue(isExpanded ? null : issue.id);
                            }}
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="w-3 h-3" />
                                Hide Details
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3 h-3" />
                                Show Details
                              </>
                            )}
                          </button>
                        </div>

                        {isExpanded && issue.mixedContentUrls && issue.mixedContentUrls.length > 0 && (
                          <div className="pt-4 border-t border-slate-200">
                            <h4 className="text-sm font-semibold text-slate-900 mb-3">Mixed Content Resources:</h4>
                            <div className="space-y-2">
                              {issue.mixedContentUrls.map((resourceUrl, idx) => (
                                <div key={idx} className="bg-red-50 border border-red-200 rounded p-2 text-sm">
                                  <div className="flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                                    <span className="text-red-800 break-all font-mono text-xs">{resourceUrl}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded">
                              <p className="text-xs text-amber-900">
                                <strong>Fix:</strong> Update all HTTP URLs to HTTPS or use protocol-relative URLs (//)
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </Tabs>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-orange-600" />
            <h2 className="text-lg font-bold text-slate-900">Page Speed Guidelines</h2>
          </div>
          <div className="space-y-3 text-sm text-slate-700">
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="font-semibold text-green-900 mb-1">Fast: &lt; 2 seconds</p>
              <p className="text-xs text-green-800">Excellent user experience and SEO performance</p>
            </div>
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="font-semibold text-yellow-900 mb-1">Moderate: 2-3 seconds</p>
              <p className="text-xs text-yellow-800">Acceptable but could be improved</p>
            </div>
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="font-semibold text-red-900 mb-1">Slow: &gt; 3 seconds</p>
              <p className="text-xs text-red-800">Critical performance issue affecting conversions and SEO</p>
            </div>
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-800">
                <strong>Note:</strong> Page speed is a confirmed ranking factor and significantly impacts user experience, bounce rates, and conversion rates.
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-bold text-slate-900">HTTPS Benefits</h2>
          </div>
          <div className="space-y-2 text-sm text-slate-700">
            <div className="flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                ✓
              </div>
              <div>
                <p className="font-semibold text-slate-900">Security</p>
                <p className="text-xs text-slate-600">Encrypts data between user and server</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                ✓
              </div>
              <div>
                <p className="font-semibold text-slate-900">Trust</p>
                <p className="text-xs text-slate-600">Browsers mark HTTP sites as "Not Secure"</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                ✓
              </div>
              <div>
                <p className="font-semibold text-slate-900">SEO Ranking</p>
                <p className="text-xs text-slate-600">HTTPS is a confirmed ranking signal</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                ✓
              </div>
              <div>
                <p className="font-semibold text-slate-900">HTTP/2 Support</p>
                <p className="text-xs text-slate-600">Faster page loads with modern protocols</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                ✓
              </div>
              <div>
                <p className="font-semibold text-slate-900">Referrer Data</p>
                <p className="text-xs text-slate-600">Preserves analytics data in referrals</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-bold text-slate-900 mb-4">Technical SEO Best Practices</h2>
        <div className="space-y-4">
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-orange-900 mb-2">Optimize Page Speed</h3>
                <div className="text-sm text-orange-800 space-y-1">
                  <p><strong>Key factors affecting speed:</strong></p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li>Server response time (TTFB)</li>
                    <li>Image optimization and compression</li>
                    <li>CSS and JavaScript minification</li>
                    <li>Browser caching</li>
                    <li>Content Delivery Network (CDN) usage</li>
                    <li>Reducing HTTP requests</li>
                  </ul>
                  <p className="mt-2 font-semibold">Target: Keep page load under 3 seconds for optimal performance</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-red-900 mb-2">Migrate to HTTPS</h3>
                <div className="text-sm text-red-800 space-y-1">
                  <p>All pages should be served over HTTPS, especially:</p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li>Login and registration pages</li>
                    <li>Checkout and payment pages</li>
                    <li>Contact forms</li>
                    <li>User account pages</li>
                  </ul>
                  <p className="mt-2 font-semibold">Action: Implement SSL certificate and redirect all HTTP traffic to HTTPS</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-yellow-900 mb-2">SSL Certificate Monitoring</h3>
                <div className="text-sm text-yellow-800 space-y-1">
                  <p><strong>Regular maintenance:</strong></p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li>Monitor certificate expiration dates</li>
                    <li>Set up auto-renewal for certificates</li>
                    <li>Test SSL configuration regularly</li>
                    <li>Use strong encryption protocols (TLS 1.2+)</li>
                    <li>Include all subdomains in certificate</li>
                  </ul>
                  <p className="mt-2 font-semibold">Recommendation: Renew certificates at least 30 days before expiry</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-blue-900 mb-2">Fix Mixed Content</h3>
                <div className="text-sm text-blue-800 space-y-1">
                  <p>Mixed content occurs when HTTPS pages load HTTP resources. This:</p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li>Reduces security of the entire page</li>
                    <li>Triggers browser warnings</li>
                    <li>May be blocked by browsers entirely</li>
                    <li>Harms user trust</li>
                  </ul>
                  <p className="mt-2 font-semibold">Fix: Update all resource URLs to HTTPS (images, scripts, stylesheets, fonts)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
