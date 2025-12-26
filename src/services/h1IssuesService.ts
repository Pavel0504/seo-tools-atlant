import { supabase } from '../lib/supabase';
import { H1Issue } from '../types';

export interface H1IssueFilters {
  searchQuery?: string;
  issueTypes?: ('missing' | 'multiple' | 'duplicate')[];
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

export async function getH1Issues(
  filters: H1IssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<H1Issue>> {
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
    .from('h1_issues')
    .select('*', { count: 'exact' })
    .eq('scan_id', latestScan.id);

  if (filters.searchQuery) {
    query = query.or(
      `url.ilike.%${filters.searchQuery}%,h1_texts::text.ilike.%${filters.searchQuery}%`
    );
  }

  if (filters.issueTypes && filters.issueTypes.length > 0) {
    query = query.in('issue_type', filters.issueTypes);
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
    console.error('Error fetching H1 issues:', error);
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const issues: H1Issue[] = (data || []).map((item: any) => ({
    id: item.id,
    url: item.url,
    h1Tags: Array.isArray(item.h1_texts) ? item.h1_texts : [],
    count: item.h1_count || 0,
    duplicateUrls: Array.isArray(item.duplicate_with_urls) ? item.duplicate_with_urls : [],
    discoveredAt: new Date(item.detected_at),
    scanId: item.scan_id,
    severity: item.issue_type === 'missing' ? 'critical' : item.issue_type === 'multiple' ? 'critical' : 'warning',
  }));

  return {
    data: issues,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getMissingH1(
  filters: H1IssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<H1Issue>> {
  return getH1Issues(
    {
      ...filters,
      issueTypes: ['missing'],
    },
    page,
    pageSize
  );
}

export async function getMultipleH1(
  filters: H1IssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<H1Issue>> {
  return getH1Issues(
    {
      ...filters,
      issueTypes: ['multiple'],
    },
    page,
    pageSize
  );
}

export async function getDuplicateH1(
  filters: H1IssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<H1Issue>> {
  return getH1Issues(
    {
      ...filters,
      issueTypes: ['duplicate'],
    },
    page,
    pageSize
  );
}

export async function getH1IssueStats() {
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
      missing: 0,
      multiple: 0,
      duplicate: 0,
    };
  }

  const [totalResult, missingResult, multipleResult, duplicateResult] =
    await Promise.all([
      supabase
        .from('h1_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id),
      supabase
        .from('h1_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'missing'),
      supabase
        .from('h1_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'multiple'),
      supabase
        .from('h1_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'duplicate'),
    ]);

  return {
    total: totalResult.count || 0,
    missing: missingResult.count || 0,
    multiple: multipleResult.count || 0,
    duplicate: duplicateResult.count || 0,
  };
}
