import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: string;
  priority?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { scan_id } = await req.json();

    if (!scan_id) {
      return new Response(
        JSON.stringify({ error: 'scan_id is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const sitemapIndexUrl = 'https://atlantpro24.ru/sitemap.xml';
    console.log('Fetching sitemap index from:', sitemapIndexUrl);

    const indexResponse = await fetch(sitemapIndexUrl);
    if (!indexResponse.ok) {
      throw new Error(`Failed to fetch sitemap index: ${indexResponse.status}`);
    }

    const indexXml = await indexResponse.text();
    const sitemapUrls = extractSitemapUrls(indexXml);
    console.log('Found sitemap files:', sitemapUrls.length);

    const allSitemapUrls: SitemapUrl[] = [];

    for (const sitemapUrl of sitemapUrls) {
      try {
        console.log('Fetching sitemap:', sitemapUrl);
        const sitemapResponse = await fetch(sitemapUrl);
        if (!sitemapResponse.ok) {
          console.error(`Failed to fetch ${sitemapUrl}: ${sitemapResponse.status}`);
          await supabase.from('sitemap_issues').insert({
            scan_id,
            url: sitemapUrl,
            issue_type: 'sitemap_error',
            sitemap_url: sitemapIndexUrl,
          });
          continue;
        }

        const sitemapXml = await sitemapResponse.text();
        const urls = extractUrlsFromSitemap(sitemapXml);
        console.log(`Extracted ${urls.length} URLs from ${sitemapUrl}`);

        for (const urlData of urls) {
          allSitemapUrls.push({ ...urlData, sitemap_url: sitemapUrl });
        }
      } catch (error) {
        console.error(`Error processing ${sitemapUrl}:`, error);
        await supabase.from('sitemap_issues').insert({
          scan_id,
          url: sitemapUrl,
          issue_type: 'sitemap_error',
          sitemap_url: sitemapIndexUrl,
        });
      }
    }

    console.log('Total URLs found in sitemaps:', allSitemapUrls.length);

    const { data: scannedUrls, error: urlsError } = await supabase
      .from('urls')
      .select('url, status_code');

    if (urlsError) {
      throw new Error(`Failed to fetch scanned URLs: ${urlsError.message}`);
    }

    console.log('Scanned URLs in database:', scannedUrls?.length || 0);

    const scannedUrlSet = new Set(scannedUrls?.map(u => u.url) || []);
    const sitemapUrlSet = new Set(allSitemapUrls.map(u => u.loc));

    const issues = [];

    for (const sitemapUrl of allSitemapUrls) {
      if (!scannedUrlSet.has(sitemapUrl.loc)) {
        issues.push({
          scan_id,
          url: sitemapUrl.loc,
          issue_type: 'missing_from_crawl',
          sitemap_url: sitemapUrl.sitemap_url,
        });
      }
    }

    for (const scannedUrl of scannedUrls || []) {
      if (!sitemapUrlSet.has(scannedUrl.url)) {
        if (scannedUrl.status_code === 200) {
          issues.push({
            scan_id,
            url: scannedUrl.url,
            issue_type: 'missing_from_sitemap',
            sitemap_url: sitemapIndexUrl,
          });
        }
      }
    }

    for (const scannedUrl of scannedUrls || []) {
      if (sitemapUrlSet.has(scannedUrl.url) && scannedUrl.status_code !== 200) {
        issues.push({
          scan_id,
          url: scannedUrl.url,
          issue_type: 'noindex_in_sitemap',
          sitemap_url: sitemapIndexUrl,
        });
      }
    }

    console.log('Total issues found:', issues.length);

    if (issues.length > 0) {
      const { error: insertError } = await supabase
        .from('sitemap_issues')
        .insert(issues);

      if (insertError) {
        throw new Error(`Failed to insert issues: ${insertError.message}`);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        total_sitemap_urls: allSitemapUrls.length,
        total_scanned_urls: scannedUrls?.length || 0,
        total_issues: issues.length,
        issues_breakdown: {
          missing_from_crawl: issues.filter(i => i.issue_type === 'missing_from_crawl').length,
          missing_from_sitemap: issues.filter(i => i.issue_type === 'missing_from_sitemap').length,
          noindex_in_sitemap: issues.filter(i => i.issue_type === 'noindex_in_sitemap').length,
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in sitemap-checker:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

function extractSitemapUrls(xml: string): string[] {
  const sitemapUrls: string[] = [];
  const locRegex = /<loc>([^<]+)<\/loc>/g;
  let match;

  while ((match = locRegex.exec(xml)) !== null) {
    sitemapUrls.push(match[1]);
  }

  return sitemapUrls;
}

function extractUrlsFromSitemap(xml: string): SitemapUrl[] {
  const urls: SitemapUrl[] = [];
  const urlRegex = /<url>([\s\S]*?)<\/url>/g;
  let match;

  while ((match = urlRegex.exec(xml)) !== null) {
    const urlBlock = match[1];
    const locMatch = /<loc>([^<]+)<\/loc>/.exec(urlBlock);
    const lastmodMatch = /<lastmod>([^<]+)<\/lastmod>/.exec(urlBlock);
    const changefreqMatch = /<changefreq>([^<]+)<\/changefreq>/.exec(urlBlock);
    const priorityMatch = /<priority>([^<]+)<\/priority>/.exec(urlBlock);

    if (locMatch) {
      urls.push({
        loc: locMatch[1],
        lastmod: lastmodMatch?.[1],
        changefreq: changefreqMatch?.[1],
        priority: priorityMatch?.[1],
      });
    }
  }

  return urls;
}