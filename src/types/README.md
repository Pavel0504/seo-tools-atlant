# TypeScript Type System Documentation

This directory contains the complete type system for the SEO Monitoring application.

## Overview

The type system is organized into several files:

- **seo.ts** - Core SEO monitoring types and interfaces
- **constants.ts** - Application constants and enums
- **utils.ts** - Type utility functions and helpers
- **navigation.ts** - Navigation and routing types
- **index.ts** - Re-exports all types for easy importing

## Usage

Import types from the main index file:

```typescript
import {
  HttpStatusIssue,
  IssueSeverity,
  Scan,
  getTitleSeverity,
  ISSUE_SEVERITY
} from '../types';
```

## Core Types

### Base Types

- **IssueSeverity** - `'critical' | 'warning' | 'info'`
- **HttpStatusCode** - `number`
- **BaseIssue** - Base interface for all issues

### Issue Types

Each module has its own issue type extending `BaseIssue`:

- **HttpStatusIssue** - 404, 5xx errors
- **RedirectIssue** - Redirect information
- **RedirectChain** - Chain of redirects
- **TitleIssue** - Title tag problems
- **MetaDescriptionIssue** - Meta description issues
- **H1Issue** - H1 tag problems
- **CanonicalIssue** - Canonical tag issues
- **ImageIssue** - Image-related problems
- **IndexationIssue** - Indexation blocks
- **InternalLinkIssue** - Internal link problems
- **ContentIssue** - Content quality issues
- **XmlSitemapIssue** - Sitemap problems
- **StructuredDataIssue** - Schema markup issues
- **HreflangIssue** - Hreflang implementation problems
- **TechnicalIssue** - Technical SEO issues

### System Types

- **Scan** - Scanning process information
- **Site** - Website configuration
- **ScanConfiguration** - Scan settings
- **NotificationSettings** - User notification preferences
- **DashboardStats** - Dashboard statistics
- **FilterOptions** - Filtering and pagination
- **ExportFormat** - Data export options

### Metrics Types

- **IndexStatus** - Search engine index data
- **CoreWebVitalMetric** - Performance metrics
- **SchemaMarkup** - Schema.org markup data

## Constants

All application constants are defined with TypeScript `as const` for type safety:

```typescript
import { ISSUE_SEVERITY, HTTP_STATUS_CODES, TITLE_LENGTH } from '../types';

// Usage
const severity = ISSUE_SEVERITY.CRITICAL;
const notFound = HTTP_STATUS_CODES.NOT_FOUND;
```

### Available Constants

- **ISSUE_SEVERITY** - Issue severity levels
- **HTTP_STATUS_CODES** - Common HTTP status codes
- **TITLE_LENGTH** - Title length thresholds
- **META_DESCRIPTION_LENGTH** - Description length limits
- **CONTENT_LENGTH** - Content size thresholds
- **PAGE_SPEED** - Page load time thresholds
- **IMAGE_SIZE** - Image file size limits
- **CORE_WEB_VITALS_THRESHOLDS** - CWV metric limits
- **SEVERITY_COLORS** - Tailwind CSS classes for severity levels
- **CWV_RATING_COLORS** - Tailwind CSS classes for CWV ratings

## Utility Functions

Helper functions for working with types and calculating metrics:

### Severity Calculation

```typescript
import { getTitleSeverity, getMetaDescriptionSeverity } from '../types';

const severity = getTitleSeverity(45); // 'info' | 'warning' | 'critical'
const metaSeverity = getMetaDescriptionSeverity(120);
```

### Formatting Functions

```typescript
import {
  formatFileSize,
  formatDuration,
  formatDate,
  truncateUrl
} from '../types';

const size = formatFileSize(245678); // "240.31 KB"
const time = formatDuration(3500); // "3.50s"
const url = truncateUrl('https://example.com/very/long/url', 30);
```

### Health Score

```typescript
import { calculateHealthScore, getHealthScoreColor } from '../types';

const score = calculateHealthScore(100, 5, 15); // Returns 0-100
const colors = getHealthScoreColor(score); // Returns color classes
```

## Type Guards

Create type guards for runtime type checking:

```typescript
function isHttpStatusIssue(issue: BaseIssue): issue is HttpStatusIssue {
  return 'statusCode' in issue;
}

function isCritical(severity: IssueSeverity): boolean {
  return severity === ISSUE_SEVERITY.CRITICAL;
}
```

## Best Practices

1. **Always use types from this system** - Don't create duplicate types
2. **Import from index** - Use `import { Type } from '../types'`
3. **Use constants** - Never hardcode values that exist in constants
4. **Leverage utility functions** - Don't reimplement formatting logic
5. **Extend base types** - Create new issue types by extending `BaseIssue`

## Examples

### Working with Issues

```typescript
import { HttpStatusIssue, getHttpStatusSeverity, SEVERITY_COLORS } from '../types';

function renderIssue(issue: HttpStatusIssue) {
  const severity = getHttpStatusSeverity(issue.statusCode);
  const colors = SEVERITY_COLORS[severity];

  return (
    <div className={`${colors.bg} ${colors.border} border rounded-lg p-4`}>
      <span className={colors.text}>{issue.url}</span>
    </div>
  );
}
```

### Creating Filters

```typescript
import { FilterOptions, SORT_ORDER, DEFAULT_PAGE_SIZE } from '../types';

const filters: FilterOptions = {
  severity: ['critical', 'warning'],
  sortBy: 'discoveredAt',
  sortOrder: SORT_ORDER.DESC,
  pageSize: DEFAULT_PAGE_SIZE,
  currentPage: 1,
};
```

### Core Web Vitals

```typescript
import {
  CoreWebVitalMetric,
  getCoreWebVitalRating,
  CWV_RATING_COLORS
} from '../types';

function displayMetric(metric: CoreWebVitalMetric) {
  const rating = getCoreWebVitalRating(metric.metricType, metric.value);
  const colors = CWV_RATING_COLORS[rating];

  return (
    <div className={colors.bg}>
      <span className={colors.text}>{metric.value}</span>
    </div>
  );
}
```
