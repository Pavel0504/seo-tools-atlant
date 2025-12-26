# UI Components Library

This directory contains reusable UI components for the SEO Monitoring application.

## Components

### StatCard
Display statistics with icon and optional trend indicator.

```tsx
import { StatCard } from '../components/ui';
import { AlertTriangle } from 'lucide-react';

<StatCard
  label="Critical Issues"
  value={15}
  color="text-red-600"
  bgColor="bg-red-100"
  icon={AlertTriangle}
  trend={{ value: 5, direction: 'up' }}
/>
```

### Badge
Display severity levels or status indicators.

```tsx
import { Badge } from '../components/ui';

<Badge severity="critical" />
<Badge severity="warning" label="Needs Attention" />
```

### Table
Display tabular data with sorting support.

```tsx
import { Table, Column } from '../components/ui';

const columns: Column<MyData>[] = [
  { key: 'url', label: 'URL', sortable: true },
  { key: 'status', label: 'Status', render: (item) => <Badge severity={item.severity} /> },
];

<Table
  columns={columns}
  data={myData}
  sortBy="url"
  sortOrder="asc"
  onSort={(key) => handleSort(key)}
/>
```

### Pagination
Navigate through paginated data.

```tsx
import { Pagination } from '../components/ui';

<Pagination
  currentPage={1}
  totalPages={10}
  pageSize={25}
  totalItems={250}
  onPageChange={(page) => setCurrentPage(page)}
  onPageSizeChange={(size) => setPageSize(size)}
/>
```

### FilterPanel
Create filter interfaces with checkboxes and controls.

```tsx
import { FilterPanel, FilterGroup, FilterCheckbox } from '../components/ui';

<FilterPanel onClear={() => clearFilters()}>
  <FilterGroup label="Severity">
    <FilterCheckbox
      label="Critical"
      checked={filters.critical}
      onChange={(checked) => setFilter('critical', checked)}
      count={15}
    />
  </FilterGroup>
</FilterPanel>
```

### SearchInput
Search input field with clear button.

```tsx
import { SearchInput } from '../components/ui';

<SearchInput
  value={searchQuery}
  onChange={(value) => setSearchQuery(value)}
  placeholder="Search URLs..."
/>
```

### EmptyState
Display empty state messages.

```tsx
import { EmptyState } from '../components/ui';
import { Search } from 'lucide-react';

<EmptyState
  icon={Search}
  title="No issues found"
  description="Your website looks great!"
  action={<button>Run new scan</button>}
/>
```

### LoadingSpinner & LoadingState
Display loading indicators.

```tsx
import { LoadingSpinner, LoadingState } from '../components/ui';

<LoadingSpinner size="lg" />
<LoadingState message="Scanning your website..." />
```

### Card
Container component for content sections.

```tsx
import { Card, CardHeader } from '../components/ui';

<Card>
  <CardHeader
    title="Recent Issues"
    description="Last 7 days"
    action={<button>View all</button>}
  />
  <div>Card content here</div>
</Card>
```

### Button
Standardized button component.

```tsx
import { Button } from '../components/ui';
import { Download } from 'lucide-react';

<Button
  variant="primary"
  size="md"
  icon={Download}
  onClick={() => handleExport()}
>
  Export Data
</Button>
```

### ProgressBar
Display progress or percentage values.

```tsx
import { ProgressBar } from '../components/ui';

<ProgressBar
  value={75}
  max={100}
  color="green"
  size="md"
  showLabel
  label="Health Score"
/>
```

### Tabs
Create tabbed interfaces.

```tsx
import { Tabs, Tab } from '../components/ui';

const tabs: Tab[] = [
  { id: 'all', label: 'All Issues', count: 42 },
  { id: 'critical', label: 'Critical', count: 15 },
];

<Tabs
  tabs={tabs}
  activeTab={activeTab}
  onChange={(id) => setActiveTab(id)}
>
  <div>Tab content here</div>
</Tabs>
```

## Color Scheme

The UI components follow a consistent color scheme:

- **Critical/Error**: Red (`red-600`, `red-100`)
- **Warning**: Yellow (`yellow-600`, `yellow-100`)
- **Info/Success**: Blue/Green (`blue-600`, `green-600`)
- **Neutral**: Slate (`slate-600`, `slate-100`)

These colors are defined in `src/types/constants.ts` as `SEVERITY_COLORS` and `CWV_RATING_COLORS`.

## Usage Guidelines

1. **Import from index**: Always import from `'../components/ui'` rather than individual files
2. **Consistent styling**: Use the provided color schemes and size options
3. **Accessibility**: All interactive components support keyboard navigation
4. **Responsive**: Components are mobile-friendly and responsive by default
5. **Type safety**: All components are fully typed with TypeScript

## Examples

See the module pages in `src/pages/modules/` for real-world usage examples of these components.
