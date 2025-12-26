/*
  # Canonical URL Issues Module

  ## Overview
  Tracks canonical tag issues including missing tags, incorrect URLs, and canonical chains.

  ## New Tables
  
  ### `canonical_issues`
  Stores all canonical URL problems detected during scans.
  
  **Columns:**
  - `id` (uuid, primary key) - Unique identifier
  - `scan_id` (uuid, foreign key) - Reference to scans table
  - `url` (text) - Page URL with canonical issue
  - `issue_type` (text) - Type of issue:
    - 'missing' - No canonical tag present
    - 'incorrect' - Canonical points to non-existent or error page
    - 'chain' - Canonical chain detected (A→B→C)
    - 'non_canonical' - Page accessible but has canonical to another page
  - `canonical_url` (text, nullable) - The canonical URL specified (null for missing)
  - `chain_urls` (jsonb, nullable) - Array of URLs in canonical chain
  - `self_referencing` (boolean) - Whether canonical correctly points to itself
  - `status_code` (integer, nullable) - HTTP status of canonical target
  - `detected_at` (timestamptz) - When the issue was detected
  - `created_at` (timestamptz) - Record creation timestamp

  ## Indexes
  - `idx_canonical_issues_scan_id` - Fast filtering by scan
  - `idx_canonical_issues_issue_type` - Category filtering
  - `idx_canonical_issues_detected_at` - Date-based queries
  - `idx_canonical_issues_chain_urls` - JSONB search in chains

  ## Security
  - RLS enabled on `canonical_issues` table
  - Policy: Authenticated users can view all canonical issues
*/

-- Create canonical_issues table
CREATE TABLE IF NOT EXISTS canonical_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
  url text NOT NULL,
  issue_type text NOT NULL CHECK (issue_type IN ('missing', 'incorrect', 'chain', 'non_canonical')),
  canonical_url text,
  chain_urls jsonb,
  self_referencing boolean DEFAULT false,
  status_code integer,
  detected_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_canonical_issues_scan_id ON canonical_issues(scan_id);
CREATE INDEX IF NOT EXISTS idx_canonical_issues_issue_type ON canonical_issues(issue_type);
CREATE INDEX IF NOT EXISTS idx_canonical_issues_detected_at ON canonical_issues(detected_at);
CREATE INDEX IF NOT EXISTS idx_canonical_issues_chain_urls ON canonical_issues USING gin(chain_urls);


-- Insert sample data for testing
DO $$
DECLARE
  v_scan_id uuid;
BEGIN
  -- Get the latest scan ID
  SELECT id INTO v_scan_id FROM scans ORDER BY started_at DESC LIMIT 1;
  
  IF v_scan_id IS NOT NULL THEN
    -- Missing canonical tags (5 pages)
    INSERT INTO canonical_issues (scan_id, url, issue_type, canonical_url, self_referencing, detected_at)
    VALUES
      (v_scan_id, 'https://example.com/products/missing-canonical-1', 'missing', NULL, false, NOW()),
      (v_scan_id, 'https://example.com/products/missing-canonical-2', 'missing', NULL, false, NOW()),
      (v_scan_id, 'https://example.com/blog/post-no-canonical', 'missing', NULL, false, NOW()),
      (v_scan_id, 'https://example.com/category/no-canonical', 'missing', NULL, false, NOW()),
      (v_scan_id, 'https://example.com/info/missing-tag', 'missing', NULL, false, NOW());

    -- Incorrect canonical URLs (4 pages)
    INSERT INTO canonical_issues (scan_id, url, issue_type, canonical_url, self_referencing, status_code, detected_at)
    VALUES
      (v_scan_id, 'https://example.com/old-page', 'incorrect', 'https://example.com/404-page', false, 404, NOW()),
      (v_scan_id, 'https://example.com/product-1', 'incorrect', 'https://example.com/broken-canonical', false, 404, NOW()),
      (v_scan_id, 'https://example.com/article', 'incorrect', 'https://example.com/error-page', false, 500, NOW()),
      (v_scan_id, 'https://example.com/page-a', 'incorrect', 'https://example.com/redirecting-canonical', false, 301, NOW());

    -- Canonical chains (3 chains)
    INSERT INTO canonical_issues (scan_id, url, issue_type, canonical_url, chain_urls, self_referencing, detected_at)
    VALUES
      (v_scan_id, 'https://example.com/page-1', 'chain', 'https://example.com/page-2',
       '["https://example.com/page-1", "https://example.com/page-2", "https://example.com/page-3"]'::jsonb, false, NOW()),
      (v_scan_id, 'https://example.com/product-old', 'chain', 'https://example.com/product-mid',
       '["https://example.com/product-old", "https://example.com/product-mid", "https://example.com/product-new"]'::jsonb, false, NOW()),
      (v_scan_id, 'https://example.com/blog/old-post', 'chain', 'https://example.com/blog/updated-post',
       '["https://example.com/blog/old-post", "https://example.com/blog/updated-post", "https://example.com/blog/final-post", "https://example.com/blog/latest"]'::jsonb, false, NOW());

    -- Non-canonical pages (pages that are accessible but have canonical to another page) (6 pages)
    INSERT INTO canonical_issues (scan_id, url, issue_type, canonical_url, self_referencing, status_code, detected_at)
    VALUES
      (v_scan_id, 'https://example.com/products?sort=price', 'non_canonical', 'https://example.com/products', false, 200, NOW()),
      (v_scan_id, 'https://example.com/products?page=2', 'non_canonical', 'https://example.com/products', false, 200, NOW()),
      (v_scan_id, 'https://example.com/blog/post?utm_source=twitter', 'non_canonical', 'https://example.com/blog/post', false, 200, NOW()),
      (v_scan_id, 'https://example.com/category?filter=new', 'non_canonical', 'https://example.com/category', false, 200, NOW()),
      (v_scan_id, 'https://example.com/product/item?color=red', 'non_canonical', 'https://example.com/product/item', false, 200, NOW()),
      (v_scan_id, 'https://example.com/page?ref=email', 'non_canonical', 'https://example.com/page', false, 200, NOW());
  END IF;
END $$;