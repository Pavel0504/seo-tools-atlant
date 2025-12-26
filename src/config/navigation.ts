import { NavigationItem } from '../types/navigation';

export const navigationItems: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'BarChart3',
  },
  {
    id: 'http-status',
    label: 'HTTP Status Codes',
    icon: 'AlertTriangle',
  },
  {
    id: 'redirects',
    label: 'Redirects',
    icon: 'ArrowRightLeft',
  },
  {
    id: 'redirect-chains',
    label: 'Redirect Chains',
    icon: 'GitBranch',
  },
  {
    id: 'redirect-loops',
    label: 'Redirect Loops',
    icon: 'RefreshCcw',
  },
  {
    id: 'title-issues',
    label: 'Title Issues',
    icon: 'FileText',
  },
  {
    id: 'meta-description',
    label: 'Meta Description',
    icon: 'AlignLeft',
  },
  {
    id: 'h1-issues',
    label: 'H1 Issues',
    icon: 'Heading1',
  },
  {
    id: 'canonical',
    label: 'Canonical URL',
    icon: 'Link',
  },
  {
    id: 'image-issues',
    label: 'Image Issues',
    icon: 'Image',
  },
  {
    id: 'indexation',
    label: 'Indexation',
    icon: 'Search',
  },
  {
    id: 'internal-links',
    label: 'Internal Links',
    icon: 'Link2',
  },
  {
    id: 'content-issues',
    label: 'Content Issues',
    icon: 'FileQuestion',
  },
  {
    id: 'xml-sitemap',
    label: 'XML Sitemap',
    icon: 'Map',
  },
  {
    id: 'structured-data',
    label: 'Structured Data',
    icon: 'Code',
  },
  {
    id: 'hreflang',
    label: 'Hreflang',
    icon: 'Globe',
  },
  {
    id: 'technical-issues',
    label: 'Technical Issues',
    icon: 'Settings',
  },
  {
    id: 'site-structure',
    label: 'Site Structure',
    icon: 'Network',
  },
  {
    id: 'index-monitoring',
    label: 'Index Monitoring',
    icon: 'Activity',
  },
  {
    id: 'core-web-vitals',
    label: 'Core Web Vitals',
    icon: 'Zap',
  },
  {
    id: 'schema-monitoring',
    label: 'Schema Monitoring',
    icon: 'Database',
  },
];
