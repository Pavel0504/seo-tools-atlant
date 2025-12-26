import { supabase } from '../lib/supabase';
import { ImageIssue } from '../types';

export interface ImageIssueFilters {
  searchQuery?: string;
  issueTypes?: ('missing_alt' | 'broken_image' | 'large_file')[];
  minFileSize?: number;
  maxFileSize?: number;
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

export async function getImageIssues(
  filters: ImageIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<ImageIssue>> {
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
    .from('image_issues')
    .select('*', { count: 'exact' })
    .eq('scan_id', latestScan.id);

  if (filters.searchQuery) {
    query = query.or(
      `page_url.ilike.%${filters.searchQuery}%,image_url.ilike.%${filters.searchQuery}%,alt_text.ilike.%${filters.searchQuery}%`
    );
  }

  if (filters.issueTypes && filters.issueTypes.length > 0) {
    query = query.in('issue_type', filters.issueTypes);
  }

  if (filters.minFileSize !== undefined) {
    query = query.gte('file_size', filters.minFileSize);
  }

  if (filters.maxFileSize !== undefined) {
    query = query.lte('file_size', filters.maxFileSize);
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
    console.error('Error fetching image issues:', error);
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const issues: ImageIssue[] = (data || []).map((item: any) => {
    const recommendations = Array.isArray(item.recommendations)
      ? item.recommendations
      : [];

    return {
      id: item.id,
      url: item.page_url,
      imageUrl: item.image_url,
      alt: item.alt_text,
      fileSize: item.file_size,
      dimensions: item.width && item.height ? {
        width: item.width,
        height: item.height,
      } : undefined,
      statusCode: item.status_code,
      recommendations: recommendations,
      discoveredAt: new Date(item.detected_at),
      scanId: item.scan_id,
      severity: item.issue_type === 'broken_image' ? 'critical' : item.issue_type === 'large_file' ? 'warning' : 'critical',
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

export async function getMissingAltImages(
  filters: ImageIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<ImageIssue>> {
  return getImageIssues(
    {
      ...filters,
      issueTypes: ['missing_alt'],
    },
    page,
    pageSize
  );
}

export async function getBrokenImages(
  filters: ImageIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<ImageIssue>> {
  return getImageIssues(
    {
      ...filters,
      issueTypes: ['broken_image'],
    },
    page,
    pageSize
  );
}

export async function getLargeImages(
  filters: ImageIssueFilters = {},
  page: number = 1,
  pageSize: number = 25
): Promise<PaginatedResult<ImageIssue>> {
  return getImageIssues(
    {
      ...filters,
      issueTypes: ['large_file'],
    },
    page,
    pageSize
  );
}

export async function getImageIssueStats() {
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
      missingAlt: 0,
      brokenImages: 0,
      largeFiles: 0,
      averageFileSize: 0,
    };
  }

  const [totalResult, missingAltResult, brokenResult, largeResult, avgSizeResult] =
    await Promise.all([
      supabase
        .from('image_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id),
      supabase
        .from('image_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'missing_alt'),
      supabase
        .from('image_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'broken_image'),
      supabase
        .from('image_issues')
        .select('*', { count: 'exact', head: true })
        .eq('scan_id', latestScan.id)
        .eq('issue_type', 'large_file'),
      supabase
        .from('image_issues')
        .select('file_size')
        .eq('scan_id', latestScan.id)
        .not('file_size', 'is', null),
    ]);

  const total = totalResult.count || 0;
  const missingAlt = missingAltResult.count || 0;
  const brokenImages = brokenResult.count || 0;
  const largeFiles = largeResult.count || 0;

  let averageFileSize = 0;
  if (avgSizeResult.data && avgSizeResult.data.length > 0) {
    const sum = avgSizeResult.data.reduce((acc, item) => acc + (item.file_size || 0), 0);
    averageFileSize = Math.round(sum / avgSizeResult.data.length);
  }

  return {
    total,
    missingAlt,
    brokenImages,
    largeFiles,
    averageFileSize,
  };
}
