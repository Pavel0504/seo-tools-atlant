import { supabase } from '../lib/supabase';
import { RedirectLoop, RedirectIssue } from '../types';

export interface RedirectLoopFilters {
  searchQuery?: string;
  minSize?: number;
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

export async function getRedirectLoops(
  filters: RedirectLoopFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<RedirectLoop>> {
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
    .from('redirect_loops')
    .select('*', { count: 'exact' })
    .eq('scan_id', latestScan.id);

  if (filters.searchQuery) {
    query = query.ilike('loop_urls::text', `%${filters.searchQuery}%`);
  }

  if (filters.minSize !== undefined) {
    query = query.gte('loop_size', filters.minSize);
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
    console.error('Error fetching redirect loops:', error);
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const loops: RedirectLoop[] = (data || []).map((item: any) => {
    const loopUrls = Array.isArray(item.loop_urls)
      ? item.loop_urls
      : (typeof item.loop_urls === 'string' ? JSON.parse(item.loop_urls) : []);

    return {
      id: item.id,
      url: loopUrls[0] || '',
      loopUrls: loopUrls,
      discoveredAt: new Date(item.detected_at),
      scanId: item.scan_id,
      severity: 'critical',
    };
  });

  return {
    data: loops,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getTemporaryRedirects(
  filters: { searchQuery?: string; sortBy?: string; sortOrder?: 'asc' | 'desc' } = {},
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
    .eq('scan_id', latestScan.id)
    .eq('redirect_type', 302);

  if (filters.searchQuery) {
    query = query.or(
      `source_url.ilike.%${filters.searchQuery}%,target_url.ilike.%${filters.searchQuery}%`
    );
  }

  const sortBy = filters.sortBy || 'detected_at';
  const sortOrder = filters.sortOrder || 'desc';
  query = query.order(sortBy, { ascending: sortOrder === 'asc' });

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    console.error('Error fetching temporary redirects:', error);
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
    url: item.source_url,
    redirectType: 302,
    targetUrl: item.target_url,
    responseTime: item.response_time || 0,
    discoveredAt: new Date(item.detected_at),
    scanId: item.scan_id,
    severity: 'warning',
  }));

  return {
    data: redirects,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getRedirectLoopStats() {
  const { data: latestScan } = await supabase
    .from('scans')
    .select('id')
    .order('started_at', { ascending: false })
    .eq('status', 'completed')
    .limit(1)
    .maybeSingle();

  if (!latestScan) {
    return {
      totalLoops: 0,
      temporaryRedirects: 0,
      avgLoopSize: 0,
    };
  }

  const [loopsResult, tempRedirectsResult, avgDataResult] = await Promise.all([
    supabase
      .from('redirect_loops')
      .select('*', { count: 'exact', head: true })
      .eq('scan_id', latestScan.id),
    supabase
      .from('redirects')
      .select('*', { count: 'exact', head: true })
      .eq('scan_id', latestScan.id)
      .eq('redirect_type', 302),
    supabase
      .from('redirect_loops')
      .select('loop_size')
      .eq('scan_id', latestScan.id),
  ]);

  const totalLoops = loopsResult.count || 0;
  const temporaryRedirects = tempRedirectsResult.count || 0;

  let avgLoopSize = 0;
  if (avgDataResult.data && avgDataResult.data.length > 0) {
    const sumSize = avgDataResult.data.reduce((acc, item) => acc + (item.loop_size || 0), 0);
    avgLoopSize = Math.round((sumSize / avgDataResult.data.length) * 10) / 10;
  }

  return {
    totalLoops,
    temporaryRedirects,
    avgLoopSize,
  };
}
