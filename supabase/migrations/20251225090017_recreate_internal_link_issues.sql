/*
  # Recreate Internal Link Issues Table

  1. Changes
    - Drop existing internal_link_issues table with incorrect column names
    - Recreate with correct schema:
      - depth (not depth_level)
      - incoming_links (not incoming_links_count)
      - anchor_text (was missing)
      - detected_at NOT NULL with DEFAULT now()
  
  2. Security
    - Enable RLS
    - Policy: Authenticated users can view all internal link issues
  
  3. Test Data
    - 8 broken internal links (with target_url, anchor_text, incoming_links)
    - 5 orphan pages (with incoming_links = 0)
    - 7 deep pages (with depth, incoming_links)
*/

-- Drop existing table with incorrect schema
DROP TABLE IF EXISTS internal_link_issues CASCADE;

-- Create table with correct schema
CREATE TABLE internal_link_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL CHECK (issue_type IN ('broken_link', 'orphan', 'deep')),
  target_url text,
  depth integer,
  incoming_links integer DEFAULT 0,
  anchor_text text,
  detected_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX idx_internal_link_issues_scan_id ON internal_link_issues(scan_id);
CREATE INDEX idx_internal_link_issues_issue_type ON internal_link_issues(issue_type);
CREATE INDEX idx_internal_link_issues_depth ON internal_link_issues(depth);
CREATE INDEX idx_internal_link_issues_detected_at ON internal_link_issues(detected_at);



-- Insert test data
DO $$
DECLARE
  latest_scan_id uuid;
BEGIN
  SELECT id INTO latest_scan_id
  FROM scans
  ORDER BY started_at DESC
  LIMIT 1;

  IF latest_scan_id IS NOT NULL THEN
    -- 8 broken internal links
    INSERT INTO internal_link_issues (scan_id, url, issue_type, target_url, anchor_text, incoming_links, detected_at)
    VALUES
      (latest_scan_id, 'https://example.com/contact', 'broken_link', 'https://example.com/old-contact', 'Contact Us', 3, NOW() - INTERVAL '2 hours'),
      (latest_scan_id, 'https://example.com/about', 'broken_link', 'https://example.com/team-page', 'Meet Our Team', 5, NOW() - INTERVAL '3 hours'),
      (latest_scan_id, 'https://example.com/services', 'broken_link', 'https://example.com/pricing-old', 'View Pricing', 2, NOW() - INTERVAL '1 hour'),
      (latest_scan_id, 'https://example.com/products/item-1', 'broken_link', 'https://example.com/reviews', 'Read Reviews', 4, NOW() - INTERVAL '4 hours'),
      (latest_scan_id, 'https://example.com/blog/post-1', 'broken_link', 'https://example.com/related', 'Related Articles', 1, NOW() - INTERVAL '5 hours'),
      (latest_scan_id, 'https://example.com/home', 'broken_link', 'https://example.com/banner-link', 'Learn More', 8, NOW() - INTERVAL '30 minutes'),
      (latest_scan_id, 'https://example.com/products', 'broken_link', 'https://example.com/category-old', 'Browse Category', 6, NOW() - INTERVAL '6 hours'),
      (latest_scan_id, 'https://example.com/news', 'broken_link', 'https://example.com/archive', 'View Archive', 2, NOW() - INTERVAL '7 hours');

    -- 5 orphan pages
    INSERT INTO internal_link_issues (scan_id, url, issue_type, incoming_links, detected_at)
    VALUES
      (latest_scan_id, 'https://example.com/orphan-page-1', 'orphan', 0, NOW() - INTERVAL '1 hour'),
      (latest_scan_id, 'https://example.com/orphan-page-2', 'orphan', 0, NOW() - INTERVAL '2 hours'),
      (latest_scan_id, 'https://example.com/old-landing-page', 'orphan', 0, NOW() - INTERVAL '3 hours'),
      (latest_scan_id, 'https://example.com/test-page', 'orphan', 0, NOW() - INTERVAL '4 hours'),
      (latest_scan_id, 'https://example.com/draft-content', 'orphan', 0, NOW() - INTERVAL '5 hours');

    -- 7 deep pages
    INSERT INTO internal_link_issues (scan_id, url, issue_type, depth, incoming_links, detected_at)
    VALUES
      (latest_scan_id, 'https://example.com/deep/level1/level2/level3/level4/page-1', 'deep', 5, 1, NOW() - INTERVAL '1 hour'),
      (latest_scan_id, 'https://example.com/deep/level1/level2/level3/page-2', 'deep', 4, 2, NOW() - INTERVAL '2 hours'),
      (latest_scan_id, 'https://example.com/products/cat1/cat2/cat3/item', 'deep', 5, 1, NOW() - INTERVAL '3 hours'),
      (latest_scan_id, 'https://example.com/blog/2020/01/15/old-post', 'deep', 5, 1, NOW() - INTERVAL '4 hours'),
      (latest_scan_id, 'https://example.com/deep/very/nested/structure/page', 'deep', 6, 1, NOW() - INTERVAL '5 hours'),
      (latest_scan_id, 'https://example.com/archive/2019/category/subcategory/item', 'deep', 6, 1, NOW() - INTERVAL '6 hours'),
      (latest_scan_id, 'https://example.com/docs/manual/section/subsection/page', 'deep', 7, 1, NOW() - INTERVAL '7 hours');
  END IF;
END $$;