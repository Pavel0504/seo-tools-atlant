import { supabase } from '../lib/supabase';
import { InternalLinkIssue } from '../types';

export interface InternalLinkFilters {
  searchQuery?: string;
  issueTypes?: ('broken_link' | 'orphan' | 'deep')[];
  minDepth?: number;
  maxDepth?: number;
  dateRange?: {
    from: Date;
    to: Date;
  };
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getInternalLinkIssues(
  filters: InternalLinkFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<InternalLinkIssue>> {
  const { data: latestScan } = await supabase
    .from('scans')
    .select('id')
    .order('started_at', { ascending: false })
    .eq('status', 'completed')
    .limit(1)
    .maybeSingle();

  if (!latestScan) {
    return {
      data: [],
      total: 0,
      page: 1,
      pageSize,
      totalPages: 0,
    };
  }

  let query = supabase
    .from('internal_link_issues')
    .select('*', { count: 'exact' })
    .eq('scan_id', latestScan.id);

  if (filters.searchQuery) {
    query = query.or(
      `url.ilike.%${filters.searchQuery}%,target_url.ilike.%${filters.searchQuery}%,anchor_text.ilike.%${filters.searchQuery}%`
    );
  }

  if (filters.issueTypes && filters.issueTypes.length > 0) {
    query = query.in('issue_type', filters.issueTypes);
  }

  if (filters.minDepth !== undefined) {
    query = query.gte('depth', filters.minDepth);
  }

  if (filters.maxDepth !== undefined) {
    query = query.lte('depth', filters.maxDepth);
  }

  if (filters.dateRange) {
    query = query
      .gte('detected_at', filters.dateRange.from.toISOString())
      .lte('detected_at', filters.dateRange.to.toISOString());
  }

  const sortBy = filters.sortBy || 'detected_at';
  const sortOrder = filters.sortOrder || 'desc';
  query = query.order(sortBy, { ascending: sortOrder === 'asc' });

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    console.error('Error fetching internal link issues:', error);
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const issues: InternalLinkIssue[] = (data || []).map((item: any) => ({
    id: item.id,
    url: item.url,
    linkType: item.issue_type,
    targetUrl: item.target_url,
    depth: item.depth,
    incomingLinks: item.incoming_links || 0,
    anchorText: item.anchor_text,
    discoveredAt: new Date(item.detected_at),
    scanId: item.scan_id,
    severity: item.issue_type === 'broken_link' ? 'critical' : item.issue_type === 'orphan' ? 'critical' : 'warning',
  }));

  return {
    data: issues,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getBrokenLinks(
  filters: InternalLinkFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<InternalLinkIssue>> {
  return getInternalLinkIssues(
    {
      ...filters,
      issueTypes: ['broken_link'],
    },
    page,
    pageSize
  );
}

export async function getOrphanPages(
  filters: InternalLinkFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<InternalLinkIssue>> {
  return getInternalLinkIssues(
    {
      ...filters,
      issueTypes: ['orphan'],
    },
    page,
    pageSize
  );
}

export async function getDeepPages(
  filters: InternalLinkFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<InternalLinkIssue>> {
  return getInternalLinkIssues(
    {
      ...filters,
      issueTypes: ['deep'],
    },
    page,
    pageSize
  );
}

export async function getInternalLinkStats() {
  const { data: latestScan } = await supabase
    .from('scans')
    .select('id')
    .order('started_at', { ascending: false })
    .eq('status', 'completed')
    .limit(1)
    .maybeSingle();

  if (!latestScan) {
    return {
      total: 0,
      brokenLinks: 0,
      orphanPages: 0,
      deepPages: 0,
      averageDepth: 0,
    };
  }

  const [totalResult, brokenResult, orphanResult, deepResult, avgDepthResult] =
    await Promise.all([
      supabase
        .from('internal_link_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id),
      supabase
        .from('internal_link_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'broken_link'),
      supabase
        .from('internal_link_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'orphan'),
      supabase
        .from('internal_link_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'deep'),
      supabase
        .from('internal_link_issues')
        .select('depth')
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'deep')
        .not('depth', 'is', null),
    ]);

  const total = totalResult.count || 0;
  const brokenLinks = brokenResult.count || 0;
  const orphanPages = orphanResult.count || 0;
  const deepPages = deepResult.count || 0;

  let averageDepth = 0;
  if (avgDepthResult.data && avgDepthResult.data.length > 0) {
    const sumDepth = avgDepthResult.data.reduce((acc, item) => acc + (item.depth || 0), 0);
    averageDepth = Math.round((sumDepth / avgDepthResult.data.length) * 10) / 10;
  }

  return {
    total,
    brokenLinks,
    orphanPages,
    deepPages,
    averageDepth,
  };
}
