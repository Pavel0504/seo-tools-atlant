import { supabase } from '../lib/supabase';
import { ContentIssue } from '../types';

export interface ContentIssueFilters {
  searchQuery?: string;
  issueTypes?: ('duplicate' | 'thin' | 'empty')[];
  minWordCount?: number;
  maxWordCount?: number;
  minSimilarity?: number;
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

export async function getContentIssues(
  filters: ContentIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<ContentIssue>> {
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
    .from('content_issues')
    .select('*', { count: 'exact' })
    .eq('scan_id', latestScan.id);

  if (filters.searchQuery) {
    query = query.or(
      `url.ilike.%${filters.searchQuery}%,duplicate_urls::text.ilike.%${filters.searchQuery}%`
    );
  }

  if (filters.issueTypes && filters.issueTypes.length > 0) {
    query = query.in('issue_type', filters.issueTypes);
  }

  if (filters.minWordCount !== undefined) {
    query = query.gte('word_count', filters.minWordCount);
  }

  if (filters.maxWordCount !== undefined) {
    query = query.lte('word_count', filters.maxWordCount);
  }

  if (filters.minSimilarity !== undefined) {
    query = query.gte('content_similarity', filters.minSimilarity);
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
    console.error('Error fetching content issues:', error);
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const issues: ContentIssue[] = (data || []).map((item: any) => {
    const duplicateUrls = item.duplicate_urls
      ? (Array.isArray(item.duplicate_urls) ? item.duplicate_urls : [])
      : [];

    return {
      id: item.id,
      url: item.url,
      issueType: item.issue_type,
      wordCount: item.word_count,
      duplicateUrls: duplicateUrls,
      contentSimilarity: item.content_similarity,
      discoveredAt: new Date(item.detected_at),
      scanId: item.scan_id,
      severity: item.issue_type === 'empty' ? 'critical' : item.issue_type === 'thin' ? 'warning' : 'warning',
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

export async function getDuplicateContent(
  filters: ContentIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<ContentIssue>> {
  return getContentIssues(
    {
      ...filters,
      issueTypes: ['duplicate'],
    },
    page,
    pageSize
  );
}

export async function getThinContent(
  filters: ContentIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<ContentIssue>> {
  return getContentIssues(
    {
      ...filters,
      issueTypes: ['thin'],
    },
    page,
    pageSize
  );
}

export async function getEmptyPages(
  filters: ContentIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<ContentIssue>> {
  return getContentIssues(
    {
      ...filters,
      issueTypes: ['empty'],
    },
    page,
    pageSize
  );
}

export async function getContentIssueStats() {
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
      duplicate: 0,
      thin: 0,
      empty: 0,
      averageWordCount: 0,
    };
  }

  const [totalResult, duplicateResult, thinResult, emptyResult, avgWordCountResult] =
    await Promise.all([
      supabase
        .from('content_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id),
      supabase
        .from('content_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'duplicate'),
      supabase
        .from('content_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'thin'),
      supabase
        .from('content_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'empty'),
      supabase
        .from('content_issues')
        .select('word_count')
        .eq('scan_id', latestScan.id)
        .not('word_count', 'is', null),
    ]);

  const total = totalResult.count || 0;
  const duplicate = duplicateResult.count || 0;
  const thin = thinResult.count || 0;
  const empty = emptyResult.count || 0;

  let averageWordCount = 0;
  if (avgWordCountResult.data && avgWordCountResult.data.length > 0) {
    const sum = avgWordCountResult.data.reduce((acc, item) => acc + (item.word_count || 0), 0);
    averageWordCount = Math.round(sum / avgWordCountResult.data.length);
  }

  return {
    total,
    duplicate,
    thin,
    empty,
    averageWordCount,
  };
}
