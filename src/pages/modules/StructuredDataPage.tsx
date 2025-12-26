import { useState } from 'react';
import { Code, AlertTriangle, CheckCircle, ExternalLink, ChevronDown, ChevronUp, Search, FileText, ShoppingCart, BookOpen, HelpCircle, Building } from 'lucide-react';
import { Card, Tabs, Tab, Badge, StatCard, EmptyState } from '../../components/ui';
import { getRelativeTime, truncateUrl } from '../../types';

interface StructuredDataIssue {
  id: string;
  url: string;
  schemaType: 'product' | 'article' | 'faq' | 'organization' | 'breadcrumb';
  errorType: 'validation' | 'missing' | 'incomplete';
  errorMessage?: string;
  missingFields?: string[];
  invalidFields?: string[];
  markup: string;
  discoveredAt: Date;
  severity: 'critical' | 'warning' | 'info';
}

const testIssues: StructuredDataIssue[] = [
  {
    id: '1',
    url: 'https://atlantpro24.ru/product/washing-machine-lg',
    schemaType: 'product',
    errorType: 'validation',
    errorMessage: 'Missing required property "offers"',
    invalidFields: ['offers'],
    markup: JSON.stringify({
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": "LG Washing Machine F2V5HS2S",
      "image": "https://atlantpro24.ru/images/lg-washing.jpg",
      "description": "Front-loading washing machine with steam function",
      "brand": {
        "@type": "Brand",
        "name": "LG"
      }
    }, null, 2),
    discoveredAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '2',
    url: 'https://atlantpro24.ru/product/refrigerator-samsung',
    schemaType: 'product',
    errorType: 'incomplete',
    errorMessage: 'Missing recommended property "aggregateRating"',
    missingFields: ['aggregateRating', 'review'],
    markup: JSON.stringify({
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": "Samsung Refrigerator RT32K5000S8",
      "image": "https://atlantpro24.ru/images/samsung-fridge.jpg",
      "offers": {
        "@type": "Offer",
        "price": "45990",
        "priceCurrency": "RUB",
        "availability": "https://schema.org/InStock"
      }
    }, null, 2),
    discoveredAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '3',
    url: 'https://atlantpro24.ru/product/dishwasher-bosch',
    schemaType: 'product',
    errorType: 'validation',
    errorMessage: 'Invalid property value for "price"',
    invalidFields: ['offers.price'],
    markup: JSON.stringify({
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": "Bosch Dishwasher SMS25AI05E",
      "offers": {
        "@type": "Offer",
        "price": "29,990 руб",
        "priceCurrency": "RUB"
      }
    }, null, 2),
    discoveredAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '4',
    url: 'https://atlantpro24.ru/blog/choosing-washing-machine',
    schemaType: 'article',
    errorType: 'missing',
    errorMessage: 'Missing required property "author"',
    missingFields: ['author', 'datePublished'],
    markup: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": "How to Choose a Washing Machine",
      "image": "https://atlantpro24.ru/blog/washing-machine-guide.jpg"
    }, null, 2),
    discoveredAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '5',
    url: 'https://atlantpro24.ru/blog/energy-efficiency-tips',
    schemaType: 'article',
    errorType: 'incomplete',
    errorMessage: 'Missing recommended property "publisher"',
    missingFields: ['publisher'],
    markup: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": "Energy Efficiency Tips for Home Appliances",
      "author": {
        "@type": "Person",
        "name": "Ivan Petrov"
      },
      "datePublished": "2024-12-15"
    }, null, 2),
    discoveredAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '6',
    url: 'https://atlantpro24.ru/faq',
    schemaType: 'faq',
    errorType: 'validation',
    errorMessage: 'Invalid FAQPage structure - missing "acceptedAnswer"',
    invalidFields: ['mainEntity[0].acceptedAnswer'],
    markup: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [{
        "@type": "Question",
        "name": "How long is the warranty?"
      }]
    }, null, 2),
    discoveredAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '7',
    url: 'https://atlantpro24.ru/about',
    schemaType: 'organization',
    errorType: 'missing',
    errorMessage: 'Missing required property "logo"',
    missingFields: ['logo', 'contactPoint'],
    markup: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Atlant Pro 24",
      "url": "https://atlantpro24.ru"
    }, null, 2),
    discoveredAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '8',
    url: 'https://atlantpro24.ru/product/oven-electrolux',
    schemaType: 'product',
    errorType: 'validation',
    errorMessage: 'Missing required property "image"',
    invalidFields: ['image'],
    markup: JSON.stringify({
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": "Electrolux Built-in Oven",
      "offers": {
        "@type": "Offer",
        "price": "35990",
        "priceCurrency": "RUB"
      }
    }, null, 2),
    discoveredAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '9',
    url: 'https://atlantpro24.ru/product/microwave-panasonic',
    schemaType: 'product',
    errorType: 'incomplete',
    errorMessage: 'Missing recommended property "brand"',
    missingFields: ['brand'],
    markup: JSON.stringify({
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": "Panasonic Microwave NN-ST27HM",
      "image": "https://atlantpro24.ru/images/panasonic-micro.jpg",
      "offers": {
        "@type": "Offer",
        "price": "8990",
        "priceCurrency": "RUB"
      }
    }, null, 2),
    discoveredAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '10',
    url: 'https://atlantpro24.ru/blog/appliance-maintenance',
    schemaType: 'article',
    errorType: 'validation',
    errorMessage: 'Invalid date format in "datePublished"',
    invalidFields: ['datePublished'],
    markup: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": "Appliance Maintenance Guide",
      "author": {
        "@type": "Person",
        "name": "Maria Ivanova"
      },
      "datePublished": "December 20, 2024"
    }, null, 2),
    discoveredAt: new Date(Date.now() - 10 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '11',
    url: 'https://atlantpro24.ru/product/cooktop-zanussi',
    schemaType: 'product',
    errorType: 'validation',
    errorMessage: 'Missing required property "name"',
    invalidFields: ['name'],
    markup: JSON.stringify({
      "@context": "https://schema.org/",
      "@type": "Product",
      "image": "https://atlantpro24.ru/images/zanussi-cooktop.jpg",
      "offers": {
        "@type": "Offer",
        "price": "12990",
        "priceCurrency": "RUB"
      }
    }, null, 2),
    discoveredAt: new Date(Date.now() - 7 * 60 * 60 * 1000),
    severity: 'critical'
  },
  {
    id: '12',
    url: 'https://atlantpro24.ru/product/vacuum-dyson',
    schemaType: 'product',
    errorType: 'incomplete',
    errorMessage: 'Missing recommended property "description"',
    missingFields: ['description'],
    markup: JSON.stringify({
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": "Dyson V11 Absolute",
      "image": "https://atlantpro24.ru/images/dyson-v11.jpg",
      "brand": {
        "@type": "Brand",
        "name": "Dyson"
      },
      "offers": {
        "@type": "Offer",
        "price": "54990",
        "priceCurrency": "RUB"
      }
    }, null, 2),
    discoveredAt: new Date(Date.now() - 9 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '13',
    url: 'https://atlantpro24.ru/blog/smart-home-appliances',
    schemaType: 'article',
    errorType: 'missing',
    errorMessage: 'Missing required property "image"',
    missingFields: ['image'],
    markup: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": "Smart Home Appliances in 2024",
      "author": {
        "@type": "Person",
        "name": "Alexey Sokolov"
      },
      "datePublished": "2024-12-18"
    }, null, 2),
    discoveredAt: new Date(Date.now() - 14 * 60 * 60 * 1000),
    severity: 'warning'
  },
  {
    id: '14',
    url: 'https://atlantpro24.ru/faq/delivery',
    schemaType: 'faq',
    errorType: 'incomplete',
    errorMessage: 'FAQ with only one question - recommend adding more',
    missingFields: ['mainEntity[1+]'],
    markup: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [{
        "@type": "Question",
        "name": "Do you offer delivery?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, we offer free delivery within Moscow"
        }
      }]
    }, null, 2),
    discoveredAt: new Date(Date.now() - 11 * 60 * 60 * 1000),
    severity: 'info'
  },
  {
    id: '15',
    url: 'https://atlantpro24.ru/product/iron-philips',
    schemaType: 'product',
    errorType: 'validation',
    errorMessage: 'Invalid "availability" value',
    invalidFields: ['offers.availability'],
    markup: JSON.stringify({
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": "Philips Steam Iron",
      "offers": {
        "@type": "Offer",
        "price": "3990",
        "priceCurrency": "RUB",
        "availability": "in stock"
      }
    }, null, 2),
    discoveredAt: new Date(Date.now() - 13 * 60 * 60 * 1000),
    severity: 'critical'
  }
];

const stats = {
  total: 15,
  critical: 9,
  warnings: 5,
  info: 1,
  products: 9,
  articles: 4,
  faq: 2,
  organization: 0
};

type TabType = 'all' | 'critical' | 'warnings';

export default function StructuredDataPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIssue, setExpandedIssue] = useState<string | null>(null);

  const filteredIssues = testIssues.filter((issue) => {
    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'critical' && issue.severity === 'critical') ||
      (activeTab === 'warnings' && (issue.severity === 'warning' || issue.severity === 'info'));

    const matchesSearch =
      !searchQuery ||
      issue.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.schemaType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.errorMessage?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const tabs: Tab[] = [
    { id: 'all', label: 'All Issues', count: stats.total },
    { id: 'critical', label: 'Critical Errors', count: stats.critical },
    { id: 'warnings', label: 'Warnings', count: stats.warnings + stats.info }
  ];

  const getSchemaIcon = (schemaType: string) => {
    switch (schemaType) {
      case 'product':
        return ShoppingCart;
      case 'article':
        return BookOpen;
      case 'faq':
        return HelpCircle;
      case 'organization':
        return Building;
      default:
        return FileText;
    }
  };

  const getSchemaColor = (schemaType: string) => {
    switch (schemaType) {
      case 'product':
        return 'text-blue-600 bg-blue-100';
      case 'article':
        return 'text-green-600 bg-green-100';
      case 'faq':
        return 'text-orange-600 bg-orange-100';
      case 'organization':
        return 'text-purple-600 bg-purple-100';
      default:
        return 'text-slate-600 bg-slate-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-violet-100 p-3 rounded-xl">
          <Code className="w-6 h-6 text-violet-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Structured Data Issues</h1>
          <p className="text-sm text-slate-600">Validate schema markup and missing data</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Critical Errors"
          value={stats.critical}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Warnings"
          value={stats.warnings}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Product Schemas"
          value={stats.products}
          color="text-blue-600"
          bgColor="bg-blue-100"
          icon={ShoppingCart}
        />
        <StatCard
          label="Article Schemas"
          value={stats.articles}
          color="text-green-600"
          bgColor="bg-green-100"
          icon={BookOpen}
        />
      </div>

      <Card>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={(id) => setActiveTab(id as TabType)}>
          <div className="space-y-4">
            <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-4 py-3">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by URL, schema type or error..."
                className="flex-1 bg-transparent outline-none text-sm text-slate-900 placeholder-slate-500"
              />
            </div>

            {filteredIssues.length === 0 ? (
              <EmptyState
                icon={Code}
                title="No structured data issues found"
                description="All your schema markup is valid and complete."
              />
            ) : (
              <div className="space-y-4">
                {filteredIssues.map((issue) => {
                  const SchemaIcon = getSchemaIcon(issue.schemaType);
                  const schemaColor = getSchemaColor(issue.schemaType);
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
                              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${schemaColor}`}>
                                <SchemaIcon className="w-3.5 h-3.5" />
                                <span className="text-xs font-medium capitalize">{issue.schemaType}</span>
                              </div>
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

                            <div className="space-y-2">
                              {issue.errorMessage && (
                                <div className="flex items-start gap-2">
                                  <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                                  <p className="text-sm text-slate-700 font-medium">{issue.errorMessage}</p>
                                </div>
                              )}

                              {issue.missingFields && issue.missingFields.length > 0 && (
                                <div className="bg-amber-50 border border-amber-200 rounded px-3 py-2">
                                  <p className="text-xs font-medium text-amber-900 mb-1">Missing fields:</p>
                                  <p className="text-xs text-amber-800">{issue.missingFields.join(', ')}</p>
                                </div>
                              )}

                              {issue.invalidFields && issue.invalidFields.length > 0 && (
                                <div className="bg-red-50 border border-red-200 rounded px-3 py-2">
                                  <p className="text-xs font-medium text-red-900 mb-1">Invalid fields:</p>
                                  <p className="text-xs text-red-800">{issue.invalidFields.join(', ')}</p>
                                </div>
                              )}
                            </div>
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
                                Hide Code
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3 h-3" />
                                View Code
                              </>
                            )}
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="pt-4 border-t border-slate-200">
                            <h4 className="text-sm font-semibold text-slate-900 mb-3">JSON-LD Markup:</h4>
                            <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                              <pre className="text-xs text-green-400 font-mono">
                                <code>{issue.markup}</code>
                              </pre>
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
            <Code className="w-5 h-5 text-violet-600" />
            <h2 className="text-lg font-bold text-slate-900">Schema Types Overview</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-3">
                <ShoppingCart className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-slate-900">Product Schema</p>
                  <p className="text-xs text-slate-600">Rich product results in search</p>
                </div>
              </div>
              <span className="text-lg font-bold text-blue-600">{stats.products}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-slate-900">Article Schema</p>
                  <p className="text-xs text-slate-600">Enhanced article display</p>
                </div>
              </div>
              <span className="text-lg font-bold text-green-600">{stats.articles}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div className="flex items-center gap-3">
                <HelpCircle className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-sm font-medium text-slate-900">FAQ Schema</p>
                  <p className="text-xs text-slate-600">FAQ rich snippets</p>
                </div>
              </div>
              <span className="text-lg font-bold text-orange-600">{stats.faq}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Building className="w-5 h-5 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-slate-900">Organization Schema</p>
                  <p className="text-xs text-slate-600">Business information</p>
                </div>
              </div>
              <span className="text-lg font-bold text-purple-600">{stats.organization}</span>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-bold text-slate-900">Validation Tools</h2>
          </div>
          <div className="space-y-3">
            <a
              href="https://search.google.com/test/rich-results"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors group"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">Google Rich Results Test</p>
                <p className="text-xs text-slate-600">Test your structured data</p>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
            </a>

            <a
              href="https://validator.schema.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors group"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">Schema.org Validator</p>
                <p className="text-xs text-slate-600">Validate markup syntax</p>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
            </a>

            <a
              href="https://search.google.com/search-console"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors group"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">Google Search Console</p>
                <p className="text-xs text-slate-600">Monitor rich results</p>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
            </a>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-bold text-slate-900 mb-4">Structured Data Best Practices</h2>
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <ShoppingCart className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-blue-900 mb-2">Product Schema Requirements</h3>
                <div className="text-sm text-blue-800 space-y-1">
                  <p><strong>Required:</strong> name, image, offers (with price, priceCurrency, availability)</p>
                  <p><strong>Recommended:</strong> brand, description, aggregateRating, review</p>
                  <p className="mt-2 text-xs">Enables rich product cards in search results with prices and availability.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <BookOpen className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-green-900 mb-2">Article Schema Requirements</h3>
                <div className="text-sm text-green-800 space-y-1">
                  <p><strong>Required:</strong> headline, image, datePublished, author</p>
                  <p><strong>Recommended:</strong> publisher, dateModified, articleBody</p>
                  <p className="mt-2 text-xs">Powers AMP articles and rich article snippets with publication date and author.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <HelpCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-orange-900 mb-2">FAQ Schema Requirements</h3>
                <div className="text-sm text-orange-800 space-y-1">
                  <p><strong>Required:</strong> mainEntity with Question (name) and acceptedAnswer (text)</p>
                  <p><strong>Best Practice:</strong> Include at least 3-5 questions per page</p>
                  <p className="mt-2 text-xs">Shows FAQ accordions directly in search results, increasing visibility.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Code className="w-5 h-5 text-violet-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-violet-900 mb-2">Implementation Tips</h3>
                <div className="text-sm text-violet-800 space-y-1">
                  <ul className="list-disc list-inside space-y-1">
                    <li>Use JSON-LD format (preferred by Google)</li>
                    <li>Place in &lt;head&gt; or &lt;body&gt; of HTML</li>
                    <li>Validate with Google Rich Results Test before deployment</li>
                    <li>Keep markup accurate and synchronized with visible content</li>
                    <li>Don't mark up content that isn't visible to users</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
