import { supabase } from '../lib/supabase';
import { RedirectChain } from '../types';

export interface RedirectChainFilters {
  searchQuery?: string;
  minSteps?: number;
  maxSteps?: number;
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

export async function getRedirectChains(
  filters: RedirectChainFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<RedirectChain>> {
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
    .from('redirect_chains')
    .select('*', { count: 'exact' })
    .eq('scan_id', latestScan.id);

  if (filters.searchQuery) {
    query = query.or(
      `url.ilike.%${filters.searchQuery}%,chain_urls::text.ilike.%${filters.searchQuery}%`
    );
  }

  if (filters.minSteps !== undefined) {
    query = query.gte('chain_length', filters.minSteps);
  }

  if (filters.maxSteps !== undefined) {
    query = query.lte('chain_length', filters.maxSteps);
  }

  if (filters.dateRange) {
    query = query
      .gte('detected_at', filters.dateRange.from.toISOString())
      .lte('detected_at', filters.dateRange.to.toISOString());
  }

  const sortBy = filters.sortBy || 'chain_length';
  const sortOrder = filters.sortOrder || 'desc';
  query = query.order(sortBy, { ascending: sortOrder === 'asc' });

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    console.error('Error fetching redirect chains:', error);
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const chains: RedirectChain[] = (data || []).map((item: any) => {
    const chainUrls = Array.isArray(item.chain_urls)
      ? item.chain_urls
      : (typeof item.chain_urls === 'string' ? JSON.parse(item.chain_urls) : []);

    const startUrl = item.url || chainUrls[0] || '';

    return {
      id: item.id,
      url: startUrl,
      chain: chainUrls,
      totalSteps: item.chain_length || chainUrls.length,
      totalResponseTime: item.total_response_time || 0,
      discoveredAt: new Date(item.detected_at),
      scanId: item.scan_id,
      severity: item.chain_length >= 4 ? 'critical' : item.chain_length >= 3 ? 'warning' : 'info',
    };
  });

  return {
    data: chains,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getLongChains(
  filters: RedirectChainFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<RedirectChain>> {
  return getRedirectChains(
    {
      ...filters,
      minSteps: 4,
    },
    page,
    pageSize
  );
}

export async function getMediumChains(
  filters: RedirectChainFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<RedirectChain>> {
  return getRedirectChains(
    {
      ...filters,
      minSteps: 3,
      maxSteps: 3,
    },
    page,
    pageSize
  );
}

export async function getRedirectChainStats() {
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
      longChains: 0,
      mediumChains: 0,
      averageSteps: 0,
      averageResponseTime: 0,
    };
  }

  const [totalResult, longChainsResult, mediumChainsResult, avgDataResult] = await Promise.all([
    supabase
      .from('redirect_chains')
      .select('*', { count: 'exact', head: true })
      .eq('scan_id', latestScan.id),
    supabase
      .from('redirect_chains')
      .select('*', { count: 'exact', head: true })
      .eq('scan_id', latestScan.id)
      .gte('chain_length', 4),
    supabase
      .from('redirect_chains')
      .select('*', { count: 'exact', head: true })
      .eq('scan_id', latestScan.id)
      .eq('chain_length', 3),
    supabase
      .from('redirect_chains')
      .select('chain_length, total_response_time')
      .eq('scan_id', latestScan.id),
  ]);

  const total = totalResult.count || 0;
  const longChains = longChainsResult.count || 0;
  const mediumChains = mediumChainsResult.count || 0;

  let averageSteps = 0;
  let averageResponseTime = 0;

  if (avgDataResult.data && avgDataResult.data.length > 0) {
    const sumSteps = avgDataResult.data.reduce((acc, item) => acc + (item.chain_length || 0), 0);
    const sumTime = avgDataResult.data.reduce((acc, item) => acc + (item.total_response_time || 0), 0);
    averageSteps = Math.round((sumSteps / avgDataResult.data.length) * 10) / 10;
    averageResponseTime = Math.round(sumTime / avgDataResult.data.length);
  }

  return {
    total,
    longChains,
    mediumChains,
    averageSteps,
    averageResponseTime,
  };
}
