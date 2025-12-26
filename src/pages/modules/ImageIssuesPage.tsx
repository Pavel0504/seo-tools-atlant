import { useEffect, useState } from 'react';
import { Image, AlertTriangle, FileX, HardDrive, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import {
  getImageIssues,
  getMissingAltImages,
  getBrokenImages,
  getLargeImages,
  getImageIssueStats,
  ImageIssueFilters,
} from '../../services/imageIssuesService';
import { ImageIssue } from '../../types';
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
import { formatFileSize, getRelativeTime, truncateUrl } from '../../types';

type TabType = 'all' | 'missing_alt' | 'broken' | 'large';

export default function ImageIssuesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [issues, setIssues] = useState<ImageIssue[]>([]);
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
    missingAlt: 0,
    brokenImages: 0,
    largeFiles: 0,
    averageFileSize: 0,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const filters: ImageIssueFilters = {
        searchQuery: searchQuery || undefined,
        sortBy,
        sortOrder,
      };

      let result;
      if (activeTab === 'missing_alt') {
        result = await getMissingAltImages(filters, currentPage, pageSize);
      } else if (activeTab === 'broken') {
        result = await getBrokenImages(filters, currentPage, pageSize);
      } else if (activeTab === 'large') {
        result = await getLargeImages(filters, currentPage, pageSize);
      } else {
        result = await getImageIssues(filters, currentPage, pageSize);
      }

      setIssues(result.data);
      setTotalItems(result.total);
      setTotalPages(result.totalPages);

      const statsData = await getImageIssueStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading image issues:', error);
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
    { id: 'missing_alt', label: 'Missing Alt Text', count: stats.missingAlt },
    { id: 'broken', label: 'Broken Images', count: stats.brokenImages },
    { id: 'large', label: 'Large Files', count: stats.largeFiles },
  ];

  const getIssueTypeLabel = (issue: ImageIssue): string => {
    if (!issue.alt) return 'Missing Alt Text';
    if (issue.statusCode && issue.statusCode >= 400) return 'Broken Image';
    if (issue.fileSize && issue.fileSize > 200 * 1024) return 'Large File';
    return 'Image Issue';
  };

  const getIssueDescription = (issue: ImageIssue): string => {
    if (!issue.alt) {
      return 'This image is missing alt text, which is critical for accessibility and SEO.';
    }
    if (issue.statusCode && issue.statusCode >= 400) {
      return `Image returns ${issue.statusCode} error and cannot be loaded.`;
    }
    if (issue.fileSize && issue.fileSize > 200 * 1024) {
      return `Image file size is ${formatFileSize(issue.fileSize)}, which may slow down page load times.`;
    }
    return '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-pink-100 p-3 rounded-xl">
          <Image className="w-6 h-6 text-pink-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Image Issues</h1>
          <p className="text-sm text-slate-600">Track missing alt tags, broken images and size issues</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Missing Alt Text"
          value={stats.missingAlt}
          color="text-red-600"
          bgColor="bg-red-100"
          icon={AlertTriangle}
        />
        <StatCard
          label="Broken Images"
          value={stats.brokenImages}
          color="text-orange-600"
          bgColor="bg-orange-100"
          icon={FileX}
        />
        <StatCard
          label="Large Files"
          value={stats.largeFiles}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          icon={HardDrive}
        />
        <StatCard
          label="Avg File Size"
          value={formatFileSize(stats.averageFileSize)}
          color="text-slate-600"
          bgColor="bg-slate-100"
          icon={Image}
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
                  placeholder="Search URLs, image URLs or alt text..."
                />
              </div>
            </div>

            {activeTab === 'large' && (
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium text-slate-700">Sort by:</label>
                <select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={(e) => {
                    const [newSortBy, newSortOrder] = e.target.value.split('-');
                    setSortBy(newSortBy);
                    setSortOrder(newSortOrder as 'asc' | 'desc');
                    setCurrentPage(1);
                  }}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="file_size-desc">Largest First</option>
                  <option value="file_size-asc">Smallest First</option>
                  <option value="detected_at-desc">Newest First</option>
                  <option value="detected_at-asc">Oldest First</option>
                </select>
              </div>
            )}

            {loading ? (
              <LoadingState message="Loading image issues..." />
            ) : issues.length === 0 ? (
              <EmptyState
                icon={Image}
                title="No image issues found"
                description="Great! All your images are properly optimized and accessible."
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
                              {issue.fileSize && (
                                <span className="text-xs text-slate-500">
                                  {formatFileSize(issue.fileSize)}
                                </span>
                              )}
                              {issue.dimensions && (
                                <span className="text-xs text-slate-500">
                                  {issue.dimensions.width} × {issue.dimensions.height}
                                </span>
                              )}
                            </div>

                            <div className="space-y-2 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-slate-500 min-w-16">Page:</span>
                                <a
                                  href={issue.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <span className="truncate max-w-2xl">{truncateUrl(issue.url, 100)}</span>
                                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                </a>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-xs text-slate-500 min-w-16">Image:</span>
                                <a
                                  href={issue.imageUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <span className="truncate max-w-2xl">{truncateUrl(issue.imageUrl, 100)}</span>
                                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                </a>
                              </div>

                              {issue.alt && (
                                <div className="flex items-start gap-2">
                                  <span className="text-xs text-slate-500 min-w-16">Alt text:</span>
                                  <span className="text-sm text-slate-700 flex-1">"{issue.alt}"</span>
                                </div>
                              )}
                            </div>

                            <p className="text-xs text-slate-600">{getIssueDescription(issue)}</p>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <span className="text-xs text-slate-500">
                              {getRelativeTime(issue.discoveredAt)}
                            </span>
                            {(issue.recommendations?.length || (!issue.statusCode || issue.statusCode < 400)) && (
                              <button
                                className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                                onClick={() => {
                                  setExpandedIssue(
                                    expandedIssue === issue.id ? null : issue.id
                                  );
                                }}
                              >
                                {expandedIssue === issue.id ? (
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
                            )}
                          </div>
                        </div>

                        {expandedIssue === issue.id && (
                          <div className="pt-4 border-t border-slate-200 space-y-4">
                            {(!issue.statusCode || issue.statusCode < 400) && (
                              <div>
                                <h4 className="text-sm font-semibold text-slate-900 mb-3">Image Preview:</h4>
                                <div className="bg-slate-100 rounded-lg p-4 flex items-center justify-center">
                                  <img
                                    src={issue.imageUrl}
                                    alt={issue.alt || 'Image preview'}
                                    className="max-w-full max-h-64 object-contain rounded"
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      target.style.display = 'none';
                                      const parent = target.parentElement;
                                      if (parent) {
                                        parent.innerHTML = '<div class="text-sm text-slate-500 py-8">Image could not be loaded</div>';
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            )}

                            {issue.recommendations && issue.recommendations.length > 0 && (
                              <div>
                                <h4 className="text-sm font-semibold text-slate-900 mb-2">Recommendations:</h4>
                                <ul className="space-y-2">
                                  {issue.recommendations.map((rec, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                                      <span className="text-blue-600 font-semibold mt-0.5">•</span>
                                      <span>{rec}</span>
                                    </li>
                                  ))}
                                </ul>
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
          <h2 className="text-lg font-bold text-slate-900 mb-4">Image Optimization Best Practices</h2>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-red-900 mb-2">Missing Alt Text (Critical)</h3>
                  <div className="text-sm text-red-800 space-y-2">
                    <p>
                      Alt text (alternative text) is essential for accessibility and SEO. It describes images to screen readers
                      and appears when images fail to load.
                    </p>
                    <div>
                      <p className="font-semibold mb-1">When to use alt text:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>All content images must have descriptive alt text</li>
                        <li>Decorative images should use empty alt="" (not missing)</li>
                        <li>Complex images (charts, diagrams) need detailed descriptions</li>
                        <li>Images of text should have the text as alt text</li>
                      </ul>
                    </div>
                    <div className="mt-2 p-3 bg-red-100 rounded">
                      <p className="font-semibold mb-1">Good examples:</p>
                      <ul className="list-none space-y-1 text-xs">
                        <li>• &lt;img src="logo.png" alt="Company Name Logo"&gt;</li>
                        <li>• &lt;img src="chart.png" alt="Sales increased 45% in Q3 2024"&gt;</li>
                        <li>• &lt;img src="decorative.png" alt=""&gt; (for decorative images)</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <FileX className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-orange-900 mb-2">Broken Images (404)</h3>
                  <div className="text-sm text-orange-800 space-y-2">
                    <p>
                      Broken images create a poor user experience and signal quality issues to search engines.
                      They often result from moved or deleted files, incorrect paths, or server issues.
                    </p>
                    <div>
                      <p className="font-semibold mb-1">Common causes and fixes:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Incorrect file paths: Check relative vs absolute URLs</li>
                        <li>Deleted files: Restore from backup or update references</li>
                        <li>Moved files: Update image URLs to new locations</li>
                        <li>Permission issues: Ensure images are publicly accessible</li>
                        <li>External images: Verify third-party CDN availability</li>
                      </ul>
                    </div>
                    <p className="mt-2 font-semibold">
                      Action: Fix or remove all broken image references immediately.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <HardDrive className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-900 mb-2">Large Image Files</h3>
                  <div className="text-sm text-yellow-800 space-y-2">
                    <p>
                      Large images significantly slow down page load times, negatively affecting user experience,
                      SEO rankings, and Core Web Vitals scores.
                    </p>
                    <div>
                      <p className="font-semibold mb-1">File size guidelines:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Hero images: Maximum 200 KB (compressed)</li>
                        <li>Content images: Maximum 100 KB</li>
                        <li>Thumbnails: Maximum 30 KB</li>
                        <li>Icons: Maximum 10 KB (or use SVG)</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold mb-1 mt-2">Optimization techniques:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Compress images with tools like TinyPNG, ImageOptim</li>
                        <li>Use modern formats: WebP or AVIF (85% smaller than JPEG)</li>
                        <li>Resize images to actual display dimensions</li>
                        <li>Implement lazy loading for below-the-fold images</li>
                        <li>Use responsive images with srcset attribute</li>
                        <li>Enable CDN with automatic image optimization</li>
                      </ul>
                    </div>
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
                  <h3 className="text-sm font-semibold text-green-900 mb-2">Modern Image Optimization</h3>
                  <div className="text-sm text-green-800 space-y-2">
                    <div>
                      <p className="font-semibold mb-1">Use Next-Gen Formats:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li><strong>WebP:</strong> 25-35% smaller than JPEG with same quality</li>
                        <li><strong>AVIF:</strong> 50% smaller than JPEG, best compression</li>
                        <li><strong>Fallback:</strong> Always provide JPEG/PNG fallback for older browsers</li>
                      </ul>
                    </div>
                    <div className="mt-2 p-3 bg-green-100 rounded">
                      <p className="font-semibold mb-1">Example: Responsive images with modern formats</p>
                      <code className="text-xs block whitespace-pre-wrap">
                        &lt;picture&gt;{'\n'}
                        {'  '}&lt;source srcset="image.avif" type="image/avif"&gt;{'\n'}
                        {'  '}&lt;source srcset="image.webp" type="image/webp"&gt;{'\n'}
                        {'  '}&lt;img src="image.jpg" alt="Description" loading="lazy"&gt;{'\n'}
                        &lt;/picture&gt;
                      </code>
                    </div>
                    <div>
                      <p className="font-semibold mb-1 mt-2">Lazy Loading:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Add loading="lazy" to all below-the-fold images</li>
                        <li>Improves initial page load performance</li>
                        <li>Images load as user scrolls down</li>
                        <li>Supported in all modern browsers</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold mb-1 mt-2">CDN & Automatic Optimization:</p>
                      <ul className="list-disc list-inside ml-2 space-y-1">
                        <li>Use image CDNs like Cloudinary, Imgix, or Cloudflare</li>
                        <li>Automatic format conversion and resizing</li>
                        <li>Device-specific optimization (mobile vs desktop)</li>
                        <li>Global edge caching for faster delivery</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Image className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-blue-900 mb-2">Core Web Vitals Impact</h3>
                  <div className="text-sm text-blue-800 space-y-2">
                    <p>
                      Image optimization directly affects Core Web Vitals, which are ranking factors for Google:
                    </p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li><strong>LCP (Largest Contentful Paint):</strong> Large images delay LCP. Optimize hero images first.</li>
                      <li><strong>CLS (Cumulative Layout Shift):</strong> Always specify width and height attributes to prevent layout shifts.</li>
                      <li><strong>FID (First Input Delay):</strong> Heavy image processing can block the main thread.</li>
                    </ul>
                    <p className="mt-2 font-semibold">
                      Target: LCP under 2.5s, CLS under 0.1, FID under 100ms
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
