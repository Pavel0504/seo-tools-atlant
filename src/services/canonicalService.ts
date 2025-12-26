import { supabase } from '../lib/supabase';
import { CanonicalIssue } from '../types';

export interface CanonicalFilters {
  searchQuery?: string;
  issueTypes?: ('missing' | 'incorrect' | 'chain' | 'non_canonical')[];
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

export async function getCanonicalIssues(
  filters: CanonicalFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<CanonicalIssue>> {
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
    .from('canonical_issues')
    .select('*', { count: 'exact' })
    .eq('scan_id', latestScan.id);

  if (filters.searchQuery) {
    query = query.or(
      `url.ilike.%${filters.searchQuery}%,canonical_url.ilike.%${filters.searchQuery}%`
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
    console.error('Error fetching canonical issues:', error);
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const issues: CanonicalIssue[] = (data || []).map((item: any) => {
    let chainUrls: string[] = [];
    if (item.chain_urls) {
      chainUrls = Array.isArray(item.chain_urls)
        ? item.chain_urls
        : (typeof item.chain_urls === 'string' ? JSON.parse(item.chain_urls) : []);
    }

    return {
      id: item.id,
      url: item.url,
      canonicalUrl: item.canonical_url,
      selfReferencing: item.self_referencing || false,
      chain: chainUrls,
      discoveredAt: new Date(item.detected_at),
      scanId: item.scan_id,
      severity: item.issue_type === 'missing' ? 'critical' : item.issue_type === 'incorrect' ? 'critical' : 'warning',
    };
  });

  return {
    data: issues,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getMissingCanonical(
  filters: CanonicalFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<CanonicalIssue>> {
  return getCanonicalIssues(
    {
      ...filters,
      issueTypes: ['missing'],
    },
    page,
    pageSize
  );
}

export async function getIncorrectCanonical(
  filters: CanonicalFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<CanonicalIssue>> {
  return getCanonicalIssues(
    {
      ...filters,
      issueTypes: ['incorrect'],
    },
    page,
    pageSize
  );
}

export async function getCanonicalChains(
  filters: CanonicalFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<CanonicalIssue>> {
  return getCanonicalIssues(
    {
      ...filters,
      issueTypes: ['chain'],
    },
    page,
    pageSize
  );
}

export async function getNonCanonicalPages(
  filters: CanonicalFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<CanonicalIssue>> {
  return getCanonicalIssues(
    {
      ...filters,
      issueTypes: ['non_canonical'],
    },
    page,
    pageSize
  );
}

export async function getCanonicalStats() {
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
      incorrect: 0,
      chains: 0,
      nonCanonical: 0,
    };
  }

  const [totalResult, missingResult, incorrectResult, chainsResult, nonCanonicalResult] =
    await Promise.all([
      supabase
        .from('canonical_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id),
      supabase
        .from('canonical_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'missing'),
      supabase
        .from('canonical_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'incorrect'),
      supabase
        .from('canonical_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'chain'),
      supabase
        .from('canonical_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'non_canonical'),
    ]);

  return {
    total: totalResult.count || 0,
    missing: missingResult.count || 0,
    incorrect: incorrectResult.count || 0,
    chains: chainsResult.count || 0,
    nonCanonical: nonCanonicalResult.count || 0,
  };
}
