export const ISSUE_SEVERITY = {
  CRITICAL: 'critical',
  WARNING: 'warning',
  INFO: 'info',
} as const;

export const HTTP_STATUS_CODES = {
  OK: 200,
  MOVED_PERMANENTLY: 301,
  FOUND: 302,
  TEMPORARY_REDIRECT: 307,
  PERMANENT_REDIRECT: 308,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
} as const;

export const TITLE_LENGTH = {
  MIN: 30,
  MAX: 60,
  GOOGLE_LIMIT: 580,
} as const;

export const META_DESCRIPTION_LENGTH = {
  MIN: 120,
  MAX: 160,
  GOOGLE_LIMIT: 920,
} as const;

export const CONTENT_LENGTH = {
  THIN_CONTENT_THRESHOLD: 200,
  EMPTY_CONTENT_THRESHOLD: 50,
} as const;

export const PAGE_SPEED = {
  FAST_THRESHOLD: 2000,
  SLOW_THRESHOLD: 3000,
} as const;

export const IMAGE_SIZE = {
  LARGE_FILE_THRESHOLD: 200 * 1024,
  OPTIMAL_THRESHOLD: 100 * 1024,
} as const;

export const CORE_WEB_VITALS_THRESHOLDS = {
  LCP: {
    GOOD: 2500,
    NEEDS_IMPROVEMENT: 4000,
  },
  FID: {
    GOOD: 100,
    NEEDS_IMPROVEMENT: 300,
  },
  CLS: {
    GOOD: 0.1,
    NEEDS_IMPROVEMENT: 0.25,
  },
} as const;

export const SCAN_STATUS = {
  PENDING: 'pending',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

export const SCAN_FREQUENCY = {
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
} as const;

export const INDEX_SOURCE = {
  YANDEX: 'yandex',
  GOOGLE: 'google',
} as const;

export const DEVICE_TYPE = {
  MOBILE: 'mobile',
  DESKTOP: 'desktop',
} as const;

export const SCHEMA_TYPES = {
  PRODUCT: 'product',
  ARTICLE: 'article',
  FAQ: 'faq',
  ORGANIZATION: 'organization',
  BREADCRUMB: 'breadcrumb',
  OTHER: 'other',
} as const;

export const URL_TYPES = {
  PRODUCT: 'product',
  CATEGORY: 'category',
  MANUFACTURER: 'manufacturer',
  INFORMATION: 'information',
  BLOG: 'blog',
  SYSTEM: 'system',
  OTHER: 'other',
} as const;

export const EXPORT_FORMATS = {
  CSV: 'csv',
  EXCEL: 'excel',
  PDF: 'pdf',
} as const;

export const SORT_ORDER = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export const DEFAULT_PAGE_SIZE = 25;

export const MAX_CRAWL_DEPTH = 10;

export const DEFAULT_CRAWL_DELAY = 100;

export const MAX_REDIRECT_CHAIN_LENGTH = 5;

export const SEVERITY_COLORS = {
  critical: {
    bg: 'bg-red-100',
    text: 'text-red-600',
    border: 'border-red-200',
  },
  warning: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-600',
    border: 'border-yellow-200',
  },
  info: {
    bg: 'bg-blue-100',
    text: 'text-blue-600',
    border: 'border-blue-200',
  },
} as const;

export const CWV_RATING_COLORS = {
  good: {
    bg: 'bg-green-100',
    text: 'text-green-600',
    border: 'border-green-200',
  },
  'needs-improvement': {
    bg: 'bg-yellow-100',
    text: 'text-yellow-600',
    border: 'border-yellow-200',
  },
  poor: {
    bg: 'bg-red-100',
    text: 'text-red-600',
    border: 'border-red-200',
  },
} as const;
