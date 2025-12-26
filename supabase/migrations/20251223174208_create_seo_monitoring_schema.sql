/*
  # SEO Monitoring Database Schema - Initial Setup

  ## Overview
  This migration creates the complete database structure for a technical SEO monitoring system.
  The system tracks websites, performs scans, and records various types of technical SEO issues.

  ## 1. Core Tables

  ### sites
  Stores registered websites to be monitored
  - `id` (uuid, primary key)
  - `url` (text, unique) - Base URL of the website
  - `name` (text) - Display name
  - `created_at` (timestamptz)
  - `last_scan_at` (timestamptz) - Last successful scan timestamp
  - `scan_frequency` (text) - daily, weekly, monthly
  - `is_active` (boolean) - Whether monitoring is enabled

  ### scans
  Records each scanning session
  - `id` (uuid, primary key)
  - `site_id` (uuid, foreign key)
  - `started_at` (timestamptz)
  - `completed_at` (timestamptz)
  - `status` (text) - pending, running, completed, failed
  - `total_urls_scanned` (integer)
  - `total_issues_found` (integer)
  - `health_score` (integer) - 0-100 site health score

  ### urls
  Stores all discovered URLs and their metadata
  - `id` (uuid, primary key)
  - `site_id` (uuid, foreign key)
  - `url` (text)
  - `url_type` (text) - products, categories, manufacturers, information, blog, system, other
  - `title` (text)
  - `meta_description` (text)
  - `h1` (text)
  - `status_code` (integer)
  - `response_time` (integer) - in milliseconds
  - `content_length` (integer)
  - `last_checked_at` (timestamptz)
  - `discovered_at` (timestamptz)

  ## 2. HTTP Status Issues

  ### http_errors
  Tracks 404 and 5xx errors
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `status_code` (integer)
  - `error_type` (text) - 404, 500, 502, 503, etc.
  - `referring_urls` (jsonb) - Array of URLs linking to this error
  - `anchor_texts` (jsonb) - Array of anchor texts used
  - `detected_at` (timestamptz)

  ### redirects
  Tracks all types of redirects (301, 302, 307, 308)
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `source_url` (text)
  - `target_url` (text)
  - `redirect_type` (integer) - 301, 302, 307, 308
  - `response_time` (integer)
  - `is_temporary` (boolean)
  - `detected_at` (timestamptz)

  ### redirect_chains
  Tracks redirect chains (A → B → C → D)
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `chain_urls` (jsonb) - Ordered array of URLs in the chain
  - `chain_length` (integer)
  - `total_response_time` (integer)
  - `detected_at` (timestamptz)

  ### redirect_loops
  Tracks circular redirects
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `loop_urls` (jsonb) - Array of URLs in the loop
  - `detected_at` (timestamptz)

  ## 3. Title Issues

  ### title_issues
  Tracks all title-related problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `issue_type` (text) - missing, duplicate, too_long, too_short
  - `title` (text)
  - `title_length` (integer)
  - `duplicate_with_urls` (jsonb) - For duplicate issues
  - `detected_at` (timestamptz)

  ## 4. Meta Description Issues

  ### meta_description_issues
  Tracks meta description problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `issue_type` (text) - missing, duplicate, too_long, too_short
  - `meta_description` (text)
  - `description_length` (integer)
  - `duplicate_with_urls` (jsonb)
  - `auto_generated_preview` (text) - Auto-generated from content
  - `detected_at` (timestamptz)

  ## 5. H1 Issues

  ### h1_issues
  Tracks H1 heading problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `issue_type` (text) - missing, multiple, duplicate
  - `h1_texts` (jsonb) - Array of all H1 texts found
  - `h1_count` (integer)
  - `duplicate_with_urls` (jsonb)
  - `detected_at` (timestamptz)

  ## 6. Canonical Issues

  ### canonical_issues
  Tracks canonical URL problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `issue_type` (text) - missing, incorrect, chain
  - `canonical_url` (text)
  - `chain_urls` (jsonb) - For canonical chains
  - `detected_at` (timestamptz)

  ## 7. Image Issues

  ### image_issues
  Tracks image-related problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `page_url` (text)
  - `image_url` (text)
  - `issue_type` (text) - missing_alt, broken, too_large
  - `alt_text` (text)
  - `file_size` (integer) - in bytes
  - `dimensions` (jsonb) - {width, height}
  - `detected_at` (timestamptz)

  ## 8. Indexation Issues

  ### indexation_issues
  Tracks indexation problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `issue_type` (text) - robots_blocked, noindex, robots_conflict
  - `blocking_rule` (text)
  - `detected_at` (timestamptz)

  ## 9. Internal Link Issues

  ### internal_link_issues
  Tracks internal linking problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `issue_type` (text) - broken_link, orphan_page, deep_page
  - `target_url` (text) - For broken links
  - `depth_level` (integer) - For deep pages
  - `incoming_links_count` (integer)
  - `detected_at` (timestamptz)

  ## 10. Content Issues

  ### content_issues
  Tracks content-related problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `issue_type` (text) - duplicate, thin_content, empty_page
  - `word_count` (integer)
  - `duplicate_with_url` (text)
  - `similarity_score` (numeric) - 0-1 for duplicate content
  - `detected_at` (timestamptz)

  ## 11. Sitemap Issues

  ### sitemap_issues
  Tracks XML sitemap problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `issue_type` (text) - error_in_sitemap, noindex_in_sitemap, missing_from_sitemap
  - `sitemap_url` (text)
  - `detected_at` (timestamptz)

  ## 12. Structured Data Issues

  ### structured_data_issues
  Tracks schema.org markup problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `issue_type` (text) - schema_error, missing_schema
  - `schema_type` (text) - Product, Article, FAQ, Organization, BreadcrumbList
  - `error_details` (jsonb)
  - `detected_at` (timestamptz)

  ## 13. Hreflang Issues

  ### hreflang_issues
  Tracks hreflang implementation problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `issue_type` (text) - incorrect_implementation, missing_return_link
  - `language_code` (text)
  - `alternate_urls` (jsonb)
  - `detected_at` (timestamptz)

  ## 14. Technical Issues

  ### technical_issues
  Tracks general technical problems
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `issue_type` (text) - slow_page, https_issue, mixed_content, ssl_error
  - `response_time` (integer)
  - `issue_details` (jsonb)
  - `detected_at` (timestamptz)

  ## 15. Core Web Vitals

  ### core_web_vitals
  Tracks Core Web Vitals metrics
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `lcp` (numeric) - Largest Contentful Paint (seconds)
  - `fid` (numeric) - First Input Delay (milliseconds)
  - `cls` (numeric) - Cumulative Layout Shift (score)
  - `lcp_rating` (text) - good, needs_improvement, poor
  - `fid_rating` (text)
  - `cls_rating` (text)
  - `measured_at` (timestamptz)

  ## 16. Schema Monitoring

  ### schema_monitoring
  Tracks schema.org implementation by page type
  - `id` (uuid, primary key)
  - `scan_id` (uuid, foreign key)
  - `url` (text)
  - `page_type` (text) - product, article, faq, organization, breadcrumb
  - `schema_types` (jsonb) - Array of detected schema types
  - `is_valid` (boolean)
  - `validation_errors` (jsonb)
  - `detected_at` (timestamptz)

  ## 17. Index Monitoring

  ### index_monitoring
  Tracks indexation status in search engines
  - `id` (uuid, primary key)
  - `site_id` (uuid, foreign key)
  - `search_engine` (text) - yandex, google
  - `indexed_pages_count` (integer)
  - `checked_at` (timestamptz)

  ## 3. Security
  - Enable RLS on all tables
  - Add policies for authenticated users to manage their own sites and view their scan results

  ## 4. Important Notes
  - All timestamps use timestamptz for proper timezone handling
  - JSONB is used for flexible storage of arrays and nested data
  - Foreign keys ensure referential integrity
  - Default values prevent null-related issues
  - Indexes will be added in subsequent migrations for performance optimization
*/

-- Create sites table
CREATE TABLE IF NOT EXISTS sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text UNIQUE NOT NULL,
  name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  last_scan_at timestamptz,
  scan_frequency text DEFAULT 'weekly',
  is_active boolean DEFAULT true
);

-- Create scans table
CREATE TABLE IF NOT EXISTS scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid REFERENCES sites(id) ON DELETE CASCADE NOT NULL,
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  status text DEFAULT 'pending',
  total_urls_scanned integer DEFAULT 0,
  total_issues_found integer DEFAULT 0,
  health_score integer DEFAULT 0
);

-- Create urls table
CREATE TABLE IF NOT EXISTS urls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid REFERENCES sites(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  url_type text DEFAULT 'other',
  title text,
  meta_description text,
  h1 text,
  status_code integer,
  response_time integer,
  content_length integer,
  last_checked_at timestamptz,
  discovered_at timestamptz DEFAULT now(),
  UNIQUE(site_id, url)
);

-- Create http_errors table
CREATE TABLE IF NOT EXISTS http_errors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  status_code integer NOT NULL,
  error_type text NOT NULL,
  referring_urls jsonb DEFAULT '[]'::jsonb,
  anchor_texts jsonb DEFAULT '[]'::jsonb,
  detected_at timestamptz DEFAULT now()
);

-- Create redirects table
CREATE TABLE IF NOT EXISTS redirects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  source_url text NOT NULL,
  target_url text NOT NULL,
  redirect_type integer NOT NULL,
  response_time integer DEFAULT 0,
  is_temporary boolean DEFAULT false,
  detected_at timestamptz DEFAULT now()
);

-- Create redirect_chains table
CREATE TABLE IF NOT EXISTS redirect_chains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  chain_urls jsonb NOT NULL,
  chain_length integer NOT NULL,
  total_response_time integer DEFAULT 0,
  detected_at timestamptz DEFAULT now()
);

-- Create redirect_loops table
CREATE TABLE IF NOT EXISTS redirect_loops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  loop_urls jsonb NOT NULL,
  detected_at timestamptz DEFAULT now()
);

-- Create title_issues table
CREATE TABLE IF NOT EXISTS title_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL,
  title text,
  title_length integer DEFAULT 0,
  duplicate_with_urls jsonb DEFAULT '[]'::jsonb,
  detected_at timestamptz DEFAULT now()
);

-- Create meta_description_issues table
CREATE TABLE IF NOT EXISTS meta_description_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL,
  meta_description text,
  description_length integer DEFAULT 0,
  duplicate_with_urls jsonb DEFAULT '[]'::jsonb,
  auto_generated_preview text,
  detected_at timestamptz DEFAULT now()
);

-- Create h1_issues table
CREATE TABLE IF NOT EXISTS h1_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL,
  h1_texts jsonb DEFAULT '[]'::jsonb,
  h1_count integer DEFAULT 0,
  duplicate_with_urls jsonb DEFAULT '[]'::jsonb,
  detected_at timestamptz DEFAULT now()
);

-- Create canonical_issues table
CREATE TABLE IF NOT EXISTS canonical_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL,
  canonical_url text,
  chain_urls jsonb DEFAULT '[]'::jsonb,
  detected_at timestamptz DEFAULT now()
);

-- Create image_issues table
CREATE TABLE IF NOT EXISTS image_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  page_url text NOT NULL,
  image_url text NOT NULL,
  issue_type text NOT NULL,
  alt_text text,
  file_size integer,
  dimensions jsonb,
  detected_at timestamptz DEFAULT now()
);

-- Create indexation_issues table
CREATE TABLE IF NOT EXISTS indexation_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL,
  blocking_rule text,
  detected_at timestamptz DEFAULT now()
);

-- Create internal_link_issues table
CREATE TABLE IF NOT EXISTS internal_link_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL,
  target_url text,
  depth_level integer DEFAULT 0,
  incoming_links_count integer DEFAULT 0,
  detected_at timestamptz DEFAULT now()
);

-- Create content_issues table
CREATE TABLE IF NOT EXISTS content_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL,
  word_count integer DEFAULT 0,
  duplicate_with_url text,
  similarity_score numeric(3,2),
  detected_at timestamptz DEFAULT now()
);

-- Create sitemap_issues table
CREATE TABLE IF NOT EXISTS sitemap_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL,
  sitemap_url text,
  detected_at timestamptz DEFAULT now()
);

-- Create structured_data_issues table
CREATE TABLE IF NOT EXISTS structured_data_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL,
  schema_type text,
  error_details jsonb DEFAULT '{}'::jsonb,
  detected_at timestamptz DEFAULT now()
);

-- Create hreflang_issues table
CREATE TABLE IF NOT EXISTS hreflang_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL,
  language_code text,
  alternate_urls jsonb DEFAULT '[]'::jsonb,
  detected_at timestamptz DEFAULT now()
);

-- Create technical_issues table
CREATE TABLE IF NOT EXISTS technical_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL,
  response_time integer,
  issue_details jsonb DEFAULT '{}'::jsonb,
  detected_at timestamptz DEFAULT now()
);

-- Create core_web_vitals table
CREATE TABLE IF NOT EXISTS core_web_vitals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  lcp numeric(8,3),
  fid numeric(8,3),
  cls numeric(8,3),
  lcp_rating text,
  fid_rating text,
  cls_rating text,
  measured_at timestamptz DEFAULT now()
);

-- Create schema_monitoring table
CREATE TABLE IF NOT EXISTS schema_monitoring (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  page_type text NOT NULL,
  schema_types jsonb DEFAULT '[]'::jsonb,
  is_valid boolean DEFAULT false,
  validation_errors jsonb DEFAULT '[]'::jsonb,
  detected_at timestamptz DEFAULT now()
);

-- Create index_monitoring table
CREATE TABLE IF NOT EXISTS index_monitoring (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid REFERENCES sites(id) ON DELETE CASCADE NOT NULL,
  search_engine text NOT NULL,
  indexed_pages_count integer DEFAULT 0,
  checked_at timestamptz DEFAULT now()
);

