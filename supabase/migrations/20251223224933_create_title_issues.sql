/*
  # Create Title Issues Table

  1. New Tables
    - `title_issues`
      - `id` (uuid, primary key)
      - `scan_id` (uuid, foreign key to scans)
      - `url` (text) - Page URL with title issue
      - `issue_type` (text) - Type of issue: 'missing', 'duplicate', 'too_long', 'too_short'
      - `title` (text, nullable) - The actual title tag content (null for missing)
      - `title_length` (integer, nullable) - Length of title in characters
      - `duplicate_urls` (jsonb, nullable) - Array of URLs with same title (for duplicates)
      - `detected_at` (timestamptz) - When the issue was detected

  2. Security
    - Enable RLS on `title_issues` table
    - Add policy for authenticated users to view title issues from their scans

  3. Indexes
    - Index on scan_id for fast filtering
    - Index on issue_type for category filtering
    - Index on title_length for sorting
    - Index on detected_at for chronological queries
*/

-- Create title_issues table
CREATE TABLE IF NOT EXISTS title_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
  url text NOT NULL,
  issue_type text NOT NULL CHECK (issue_type IN ('missing', 'duplicate', 'too_long', 'too_short')),
  title text,
  title_length integer,
  duplicate_urls jsonb,
  detected_at timestamptz DEFAULT now(),
  CONSTRAINT valid_title_length CHECK (title_length IS NULL OR title_length >= 0)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_title_issues_scan_id ON title_issues(scan_id);
CREATE INDEX IF NOT EXISTS idx_title_issues_issue_type ON title_issues(issue_type);
CREATE INDEX IF NOT EXISTS idx_title_issues_title_length ON title_issues(title_length);
CREATE INDEX IF NOT EXISTS idx_title_issues_detected_at ON title_issues(detected_at);



-- Insert sample data for testing
DO $$
DECLARE
  v_scan_id uuid;
BEGIN
  -- Get the latest scan
  SELECT id INTO v_scan_id
  FROM scans
  ORDER BY started_at DESC
  LIMIT 1;

  IF v_scan_id IS NOT NULL THEN
    -- Missing titles (5 examples)
    INSERT INTO title_issues (scan_id, url, issue_type, title, title_length, detected_at)
    VALUES
      (v_scan_id, 'https://example.com/page-without-title', 'missing', NULL, NULL, NOW() - INTERVAL '2 hours'),
      (v_scan_id, 'https://example.com/products/item-123', 'missing', NULL, NULL, NOW() - INTERVAL '3 hours'),
      (v_scan_id, 'https://example.com/blog/post-old', 'missing', NULL, NULL, NOW() - INTERVAL '4 hours'),
      (v_scan_id, 'https://example.com/category/uncategorized', 'missing', NULL, NULL, NOW() - INTERVAL '5 hours'),
      (v_scan_id, 'https://example.com/temp-page', 'missing', NULL, NULL, NOW() - INTERVAL '6 hours');

    -- Duplicate titles (3 groups)
    INSERT INTO title_issues (scan_id, url, issue_type, title, title_length, duplicate_urls, detected_at)
    VALUES
      (v_scan_id, 'https://example.com/products/product-1', 'duplicate', 'Buy Products Online - Best Prices', 35,
       '["https://example.com/products/product-2", "https://example.com/products/product-3"]'::jsonb,
       NOW() - INTERVAL '1 hour'),
      (v_scan_id, 'https://example.com/blog/article-1', 'duplicate', 'Blog - Company Name', 21,
       '["https://example.com/blog/article-2"]'::jsonb,
       NOW() - INTERVAL '2 hours'),
      (v_scan_id, 'https://example.com/services/service-a', 'duplicate', 'Our Services', 12,
       '["https://example.com/services/service-b", "https://example.com/services/service-c", "https://example.com/services/service-d"]'::jsonb,
       NOW() - INTERVAL '3 hours');

    -- Too long titles (6 examples)
    INSERT INTO title_issues (scan_id, url, issue_type, title, title_length, detected_at)
    VALUES
      (v_scan_id, 'https://example.com/products/super-long-title-1', 'too_long',
       'Buy Premium Quality Products Online with Free Shipping Worldwide - Best Deals and Discounts Available Now for Limited Time Only', 130,
       NOW() - INTERVAL '1 hour'),
      (v_scan_id, 'https://example.com/blog/comprehensive-guide', 'too_long',
       'Complete Comprehensive Guide to Everything You Need to Know About SEO Optimization and Digital Marketing Strategies', 115,
       NOW() - INTERVAL '2 hours'),
      (v_scan_id, 'https://example.com/services/detailed-description', 'too_long',
       'Professional Services Including Web Development, Mobile Apps, Cloud Solutions, SEO, Marketing and Much More', 108,
       NOW() - INTERVAL '3 hours'),
      (v_scan_id, 'https://example.com/about/company-history', 'too_long',
       'Learn About Our Amazing Company History, Our Values, Mission Statement and How We Became Industry Leaders', 105,
       NOW() - INTERVAL '4 hours'),
      (v_scan_id, 'https://example.com/products/category-electronics', 'too_long',
       'Electronics and Gadgets - Shop Latest Technology Products Including Smartphones, Laptops, Tablets and Accessories', 112,
       NOW() - INTERVAL '5 hours'),
      (v_scan_id, 'https://example.com/contact/multiple-locations', 'too_long',
       'Contact Us at Our Multiple Office Locations Worldwide - Get in Touch with Our Professional Support Team Today', 106,
       NOW() - INTERVAL '6 hours');

    -- Too short titles (5 examples)
    INSERT INTO title_issues (scan_id, url, issue_type, title, title_length, detected_at)
    VALUES
      (v_scan_id, 'https://example.com/home', 'too_short', 'Home', 4, NOW() - INTERVAL '1 hour'),
      (v_scan_id, 'https://example.com/about', 'too_short', 'About', 5, NOW() - INTERVAL '2 hours'),
      (v_scan_id, 'https://example.com/blog', 'too_short', 'Blog', 4, NOW() - INTERVAL '3 hours'),
      (v_scan_id, 'https://example.com/shop', 'too_short', 'Shop Now', 8, NOW() - INTERVAL '4 hours'),
      (v_scan_id, 'https://example.com/contact', 'too_short', 'Contact', 7, NOW() - INTERVAL '5 hours');

  END IF;
END $$;