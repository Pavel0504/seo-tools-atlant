import { supabase } from '../lib/supabase';

export interface DashboardStats {
  healthScore: number;
  totalIssues: number;
  criticalIssues: number;
  warnings: number;
  healthyPages: number;
  totalPages: number;
  lastScanDate: Date | null;
  hasScans: boolean;
}

export interface IssueCategoryStat {
  category: string;
  count: number;
  trend: 'up' | 'down' | 'neutral';
  icon: string;
  color: string;
}

export interface TopIssue {
  id: string;
  url: string;
  issueType: string;
  category: string;
  severity: 'critical' | 'warning' | 'info';
  detectedAt: Date;
}

export interface RecentScan {
  id: string;
  siteName: string;
  siteUrl: string;
  startedAt: Date;
  completedAt: Date | null;
  status: string;
  totalUrls: number;
  totalIssues: number;
  healthScore: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data: latestScan } = await supabase
    .from('scans')
    .select('*, sites(name, url)')
    .order('started_at', { ascending: false })
    .eq('status', 'completed')
    .limit(1)
    .maybeSingle();

  if (!latestScan) {
    return {
      healthScore: 0,
      totalIssues: 0,
      criticalIssues: 0,
      warnings: 0,
      healthyPages: 0,
      totalPages: 0,
      lastScanDate: null,
      hasScans: false,
    };
  }

  const scanId = latestScan.id;

  const [
    httpErrorsResult,
    redirectsResult,
    titleIssuesResult,
    metaDescIssuesResult,
    h1IssuesResult,
    canonicalIssuesResult,
    imageIssuesResult,
    indexationIssuesResult,
    linkIssuesResult,
    contentIssuesResult,
    sitemapIssuesResult,
    structuredDataIssuesResult,
    hreflangIssuesResult,
    technicalIssuesResult,
  ] = await Promise.all([
    supabase.from('http_errors').select('status_code', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('redirects').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('title_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('meta_description_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('h1_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('canonical_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('image_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('indexation_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('internal_link_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('content_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('sitemap_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('structured_data_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('hreflang_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('technical_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
  ]);

  const totalIssues =
    (httpErrorsResult.count || 0) +
    (redirectsResult.count || 0) +
    (titleIssuesResult.count || 0) +
    (metaDescIssuesResult.count || 0) +
    (h1IssuesResult.count || 0) +
    (canonicalIssuesResult.count || 0) +
    (imageIssuesResult.count || 0) +
    (indexationIssuesResult.count || 0) +
    (linkIssuesResult.count || 0) +
    (contentIssuesResult.count || 0) +
    (sitemapIssuesResult.count || 0) +
    (structuredDataIssuesResult.count || 0) +
    (hreflangIssuesResult.count || 0) +
    (technicalIssuesResult.count || 0);

  const criticalIssues =
    (httpErrorsResult.count || 0) +
    (titleIssuesResult.count || 0) +
    (metaDescIssuesResult.count || 0) +
    (indexationIssuesResult.count || 0);

  const warnings = totalIssues - criticalIssues;

  const totalPages = latestScan.total_urls_scanned || 0;
  const healthyPages = Math.max(0, totalPages - totalIssues);

  return {
    healthScore: latestScan.health_score || 0,
    totalIssues,
    criticalIssues,
    warnings,
    healthyPages,
    totalPages,
    lastScanDate: latestScan.completed_at ? new Date(latestScan.completed_at) : null,
    hasScans: true,
  };
}

export async function getIssueCategoryStats(): Promise<IssueCategoryStat[]> {
  const { data: latestScan } = await supabase
    .from('scans')
    .select('id')
    .order('started_at', { ascending: false })
    .eq('status', 'completed')
    .limit(1)
    .maybeSingle();

  if (!latestScan) {
    return [];
  }

  const scanId = latestScan.id;

  const [
    httpErrors,
    redirects,
    titleIssues,
    metaDescIssues,
    imageIssues,
    linkIssues,
    contentIssues,
    technicalIssues,
  ] = await Promise.all([
    supabase.from('http_errors').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('redirects').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('title_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('meta_description_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('image_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('internal_link_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('content_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    supabase.from('technical_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
  ]);

  return [
    {
      category: 'HTTP Status Codes',
      count: httpErrors.count || 0,
      trend: 'neutral',
      icon: 'AlertTriangle',
      color: 'text-red-600',
    },
    {
      category: 'Redirects',
      count: redirects.count || 0,
      trend: 'neutral',
      icon: 'ArrowRightLeft',
      color: 'text-blue-600',
    },
    {
      category: 'Title Issues',
      count: titleIssues.count || 0,
      trend: 'neutral',
      icon: 'FileText',
      color: 'text-orange-600',
    },
    {
      category: 'Meta Description',
      count: metaDescIssues.count || 0,
      trend: 'neutral',
      icon: 'AlignLeft',
      color: 'text-green-600',
    },
    {
      category: 'Image Issues',
      count: imageIssues.count || 0,
      trend: 'neutral',
      icon: 'Image',
      color: 'text-pink-600',
    },
    {
      category: 'Internal Links',
      count: linkIssues.count || 0,
      trend: 'neutral',
      icon: 'Link2',
      color: 'text-sky-600',
    },
    {
      category: 'Content Issues',
      count: contentIssues.count || 0,
      trend: 'neutral',
      icon: 'FileQuestion',
      color: 'text-rose-600',
    },
    {
      category: 'Technical Issues',
      count: technicalIssues.count || 0,
      trend: 'neutral',
      icon: 'Settings',
      color: 'text-slate-600',
    },
  ];
}

export async function getTopIssues(limit: number = 5): Promise<TopIssue[]> {
  const { data: latestScan } = await supabase
    .from('scans')
    .select('id')
    .order('started_at', { ascending: false })
    .eq('status', 'completed')
    .limit(1)
    .maybeSingle();

  if (!latestScan) {
    return [];
  }

  const scanId = latestScan.id;

  const [httpErrors, titleIssues, metaDescIssues, linkIssues] = await Promise.all([
    supabase
      .from('http_errors')
      .select('id, url, status_code, detected_at')
      .eq('scan_id', scanId)
      .gte('status_code', 400)
      .order('detected_at', { ascending: false })
      .limit(limit),
    supabase
      .from('title_issues')
      .select('id, url, issue_type, detected_at')
      .eq('scan_id', scanId)
      .eq('issue_type', 'missing')
      .order('detected_at', { ascending: false })
      .limit(limit),
    supabase
      .from('meta_description_issues')
      .select('id, url, issue_type, detected_at')
      .eq('scan_id', scanId)
      .eq('issue_type', 'missing')
      .order('detected_at', { ascending: false })
      .limit(limit),
    supabase
      .from('internal_link_issues')
      .select('id, url, issue_type, detected_at')
      .eq('scan_id', scanId)
      .eq('issue_type', 'broken_link')
      .order('detected_at', { ascending: false })
      .limit(limit),
  ]);

  const topIssues: TopIssue[] = [];

  httpErrors.data?.forEach((issue) => {
    topIssues.push({
      id: issue.id,
      url: issue.url,
      issueType: `${issue.status_code} Error`,
      category: 'HTTP Status',
      severity: 'critical',
      detectedAt: new Date(issue.detected_at),
    });
  });

  titleIssues.data?.forEach((issue) => {
    topIssues.push({
      id: issue.id,
      url: issue.url,
      issueType: 'Missing Title',
      category: 'Title',
      severity: 'critical',
      detectedAt: new Date(issue.detected_at),
    });
  });

  metaDescIssues.data?.forEach((issue) => {
    topIssues.push({
      id: issue.id,
      url: issue.url,
      issueType: 'Missing Meta Description',
      category: 'Meta Description',
      severity: 'warning',
      detectedAt: new Date(issue.detected_at),
    });
  });

  linkIssues.data?.forEach((issue) => {
    topIssues.push({
      id: issue.id,
      url: issue.url,
      issueType: 'Broken Link',
      category: 'Internal Links',
      severity: 'critical',
      detectedAt: new Date(issue.detected_at),
    });
  });

  return topIssues
    .sort((a, b) => b.detectedAt.getTime() - a.detectedAt.getTime())
    .slice(0, limit);
}

export async function getRecentScans(limit: number = 5): Promise<RecentScan[]> {
  const { data: scans } = await supabase
    .from('scans')
    .select('*, sites(name, url)')
    .order('started_at', { ascending: false })
    .limit(limit);

  if (!scans) {
    return [];
  }

  return scans.map((scan: any) => ({
    id: scan.id,
    siteName: scan.sites?.name || 'Unknown Site',
    siteUrl: scan.sites?.url || '',
    startedAt: new Date(scan.started_at),
    completedAt: scan.completed_at ? new Date(scan.completed_at) : null,
    status: scan.status,
    totalUrls: scan.total_urls_scanned || 0,
    totalIssues: scan.total_issues_found || 0,
    healthScore: scan.health_score || 0,
  }));
}

export interface IssuesTrendData {
  date: string;
  critical: number;
  warnings: number;
  total: number;
  healthScore: number;
}

export async function getIssuesTrend(limit: number = 10): Promise<IssuesTrendData[]> {
  const { data: scans } = await supabase
    .from('scans')
    .select('*')
    .eq('status', 'completed')
    .order('started_at', { ascending: true })
    .limit(limit);

  if (!scans || scans.length === 0) {
    return [];
  }

  const trendData: IssuesTrendData[] = [];

  for (const scan of scans) {
    const scanId = scan.id;

    const [
      httpErrorsResult,
      titleIssuesResult,
      metaDescIssuesResult,
      indexationIssuesResult,
      redirectsResult,
      h1IssuesResult,
      canonicalIssuesResult,
      imageIssuesResult,
      linkIssuesResult,
      contentIssuesResult,
      sitemapIssuesResult,
      structuredDataIssuesResult,
      hreflangIssuesResult,
      technicalIssuesResult,
    ] = await Promise.all([
      supabase.from('http_errors').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('title_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('meta_description_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('indexation_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('redirects').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('h1_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('canonical_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('image_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('internal_link_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('content_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('sitemap_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('structured_data_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('hreflang_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
      supabase.from('technical_issues').select('*', { count: 'exact', head: true }).eq('scan_id', scanId),
    ]);

    const criticalIssues =
      (httpErrorsResult.count || 0) +
      (titleIssuesResult.count || 0) +
      (metaDescIssuesResult.count || 0) +
      (indexationIssuesResult.count || 0);

    const totalIssues =
      criticalIssues +
      (redirectsResult.count || 0) +
      (h1IssuesResult.count || 0) +
      (canonicalIssuesResult.count || 0) +
      (imageIssuesResult.count || 0) +
      (linkIssuesResult.count || 0) +
      (contentIssuesResult.count || 0) +
      (sitemapIssuesResult.count || 0) +
      (structuredDataIssuesResult.count || 0) +
      (hreflangIssuesResult.count || 0) +
      (technicalIssuesResult.count || 0);

    const warnings = totalIssues - criticalIssues;

    trendData.push({
      date: new Date(scan.completed_at || scan.started_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      critical: criticalIssues,
      warnings: warnings,
      total: totalIssues,
      healthScore: scan.health_score || 0,
    });
  }

  return trendData;
}
