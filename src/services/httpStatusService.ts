import { supabase } from '../lib/supabase';
import { HttpStatusIssue } from '../types';

export interface HttpStatusFilters {
  searchQuery?: string;
  statusCodes?: number[];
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

export async function getHttpErrors(
  filters: HttpStatusFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<HttpStatusIssue>> {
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
    .from('http_errors')
    .select('*', { count: 'exact' })
    .eq('scan_id', latestScan.id);

  if (filters.searchQuery) {
    query = query.ilike('url', `%${filters.searchQuery}%`);
  }

  if (filters.statusCodes && filters.statusCodes.length > 0) {
    query = query.in('status_code', filters.statusCodes);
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
    console.error('Error fetching HTTP errors:', error);
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const httpErrors: HttpStatusIssue[] = (data || []).map((item: any) => ({
    id: item.id,
    url: item.url,
    statusCode: item.status_code,
    responseTime: item.response_time || 0,
    sourceUrls: item.source_urls || [],
    anchorTexts: item.anchor_texts || [],
    discoveredAt: new Date(item.detected_at),
    scanId: item.scan_id,
    severity: item.status_code >= 500 ? 'critical' : 'critical',
  }));

  return {
    data: httpErrors,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function get404Errors(
  filters: HttpStatusFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<HttpStatusIssue>> {
  return getHttpErrors(
    {
      ...filters,
      statusCodes: [404],
    },
    page,
    pageSize
  );
}

export async function get5xxErrors(
  filters: HttpStatusFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<HttpStatusIssue>> {
  return getHttpErrors(
    {
      ...filters,
      statusCodes: [500, 502, 503, 504],
    },
    page,
    pageSize
  );
}

export async function getHttpStatusStats() {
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
      count404: 0,
      count5xx: 0,
      countOther: 0,
    };
  }

  const [count404Result, count5xxResult, totalResult] = await Promise.all([
    supabase
      .from('http_errors')
      .select('*', { count: 'exact', head: true })
      .eq('scan_id', latestScan.id)
      .eq('status_code', 404),
    supabase
      .from('http_errors')
      .select('*', { count: 'exact', head: true })
      .eq('scan_id', latestScan.id)
      .in('status_code', [500, 502, 503, 504]),
    supabase
      .from('http_errors')
      .select('*', { count: 'exact', head: true })
      .eq('scan_id', latestScan.id),
  ]);

  const count404 = count404Result.count || 0;
  const count5xx = count5xxResult.count || 0;
  const total = totalResult.count || 0;
  const countOther = total - count404 - count5xx;

  return {
    total,
    count404,
    count5xx,
    countOther,
  };
}
