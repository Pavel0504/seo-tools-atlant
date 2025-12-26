import { supabase } from '../lib/supabase';
import { RedirectIssue } from '../types';

export interface RedirectFilters {
  searchQuery?: string;
  redirectTypes?: (301 | 302 | 307 | 308)[];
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

export async function getRedirects(
  filters: RedirectFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<RedirectIssue>> {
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
    .from('redirects')
    .select('*', { count: 'exact' })
    .eq('scan_id', latestScan.id);

  if (filters.searchQuery) {
    query = query.or(
      `url.ilike.%${filters.searchQuery}%,target_url.ilike.%${filters.searchQuery}%`
    );
  }

  if (filters.redirectTypes && filters.redirectTypes.length > 0) {
    query = query.in('redirect_type', filters.redirectTypes);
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
    console.error('Error fetching redirects:', error);
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const redirects: RedirectIssue[] = (data || []).map((item: any) => ({
    id: item.id,
    url: item.url,
    redirectType: item.redirect_type,
    targetUrl: item.target_url,
    responseTime: item.response_time || 0,
    discoveredAt: new Date(item.detected_at),
    scanId: item.scan_id,
    severity: item.redirect_type === 302 || item.redirect_type === 307 ? 'warning' : 'info',
  }));

  return {
    data: redirects,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function get301Redirects(
  filters: RedirectFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<RedirectIssue>> {
  return getRedirects(
    {
      ...filters,
      redirectTypes: [301],
    },
    page,
    pageSize
  );
}

export async function get302Redirects(
  filters: RedirectFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<RedirectIssue>> {
  return getRedirects(
    {
      ...filters,
      redirectTypes: [302],
    },
    page,
    pageSize
  );
}

export async function get307Redirects(
  filters: RedirectFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<RedirectIssue>> {
  return getRedirects(
    {
      ...filters,
      redirectTypes: [307],
    },
    page,
    pageSize
  );
}

export async function get308Redirects(
  filters: RedirectFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<RedirectIssue>> {
  return getRedirects(
    {
      ...filters,
      redirectTypes: [308],
    },
    page,
    pageSize
  );
}

export async function getRedirectStats() {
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
      count301: 0,
      count302: 0,
      count307: 0,
      count308: 0,
      averageResponseTime: 0,
    };
  }

  const [count301Result, count302Result, count307Result, count308Result, totalResult, avgResponseResult] =
    await Promise.all([
      supabase
        .from('redirects')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('redirect_type', 301),
      supabase
        .from('redirects')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('redirect_type', 302),
      supabase
        .from('redirects')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('redirect_type', 307),
      supabase
        .from('redirects')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('redirect_type', 308),
      supabase
        .from('redirects')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id),
      supabase
        .from('redirects')
        .select('response_time')
        .eq('scan_id', latestScan.id),
    ]);

  const count301 = count301Result.count || 0;
  const count302 = count302Result.count || 0;
  const count307 = count307Result.count || 0;
  const count308 = count308Result.count || 0;
  const total = totalResult.count || 0;

  let averageResponseTime = 0;
  if (avgResponseResult.data && avgResponseResult.data.length > 0) {
    const sum = avgResponseResult.data.reduce((acc, item) => acc + (item.response_time || 0), 0);
    averageResponseTime = Math.round(sum / avgResponseResult.data.length);
  }

  return {
    total,
    count301,
    count302,
    count307,
    count308,
    averageResponseTime,
  };
}
