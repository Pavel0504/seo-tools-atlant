export type ModuleId =
  | 'dashboard'
  | 'http-status'
  | 'redirects'
  | 'redirect-chains'
  | 'redirect-loops'
  | 'title-issues'
  | 'meta-description'
  | 'h1-issues'
  | 'canonical'
  | 'image-issues'
  | 'indexation'
  | 'internal-links'
  | 'content-issues'
  | 'xml-sitemap'
  | 'structured-data'
  | 'hreflang'
  | 'technical-issues'
  | 'site-structure'
  | 'index-monitoring'
  | 'core-web-vitals'
  | 'schema-monitoring';

export interface NavigationItem {
  id: ModuleId;
  label: string;
  icon: string;
  children?: NavigationItem[];
}
