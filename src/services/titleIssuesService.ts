import { supabase } from '../lib/supabase';
import { TitleIssue } from '../types';

export interface TitleIssueFilters {
  searchQuery?: string;
  issueTypes?: ('missing' | 'duplicate' | 'too_long' | 'too_short')[];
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

export async function getTitleIssues(
  filters: TitleIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<TitleIssue>> {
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
    .from('title_issues')
    .select('*', { count: 'exact' })
    .eq('scan_id', latestScan.id);

  if (filters.searchQuery) {
    query = query.or(
      `url.ilike.%${filters.searchQuery}%,title.ilike.%${filters.searchQuery}%`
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
    console.error('Error fetching title issues:', error);
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const titleIssues: TitleIssue[] = (data || []).map((item: any) => ({
    id: item.id,
    url: item.url,
    title: item.title,
    length: item.title_length,
    duplicateUrls: item.duplicate_urls || [],
    discoveredAt: new Date(item.detected_at),
    scanId: item.scan_id,
    severity: item.issue_type === 'missing' ? 'critical' : item.issue_type === 'too_short' ? 'critical' : 'warning',
  }));

  return {
    data: titleIssues,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getMissingTitles(
  filters: TitleIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<TitleIssue>> {
  return getTitleIssues(
    {
      ...filters,
      issueTypes: ['missing'],
    },
    page,
    pageSize
  );
}

export async function getDuplicateTitles(
  filters: TitleIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<TitleIssue>> {
  return getTitleIssues(
    {
      ...filters,
      issueTypes: ['duplicate'],
    },
    page,
    pageSize
  );
}

export async function getLongTitles(
  filters: TitleIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<TitleIssue>> {
  return getTitleIssues(
    {
      ...filters,
      issueTypes: ['too_long'],
    },
    page,
    pageSize
  );
}

export async function getShortTitles(
  filters: TitleIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<TitleIssue>> {
  return getTitleIssues(
    {
      ...filters,
      issueTypes: ['too_short'],
    },
    page,
    pageSize
  );
}

export async function getTitleIssueStats() {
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
      duplicate: 0,
      tooLong: 0,
      tooShort: 0,
    };
  }

  const [totalResult, missingResult, duplicateResult, tooLongResult, tooShortResult] =
    await Promise.all([
      supabase
        .from('title_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id),
      supabase
        .from('title_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'missing'),
      supabase
        .from('title_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'duplicate'),
      supabase
        .from('title_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'too_long'),
      supabase
        .from('title_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'too_short'),
    ]);

  return {
    total: totalResult.count || 0,
    missing: missingResult.count || 0,
    duplicate: duplicateResult.count || 0,
    tooLong: tooLongResult.count || 0,
    tooShort: tooShortResult.count || 0,
  };
}
