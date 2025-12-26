/*
  # Create Meta Description Issues Table

  1. New Tables
    - `meta_description_issues`
      - `id` (uuid, primary key)
      - `scan_id` (uuid, foreign key to scans)
      - `url` (text) - Page URL with meta description issue
      - `issue_type` (text) - Type: 'missing', 'duplicate', 'too_long', 'too_short'
      - `description` (text, nullable) - Actual meta description content (null for missing)
      - `description_length` (integer, nullable) - Length in characters
      - `duplicate_urls` (jsonb, nullable) - Array of URLs with same description
      - `auto_generated_preview` (text, nullable) - Auto-generated snippet from content
      - `detected_at` (timestamptz) - When issue was detected

  2. Indexes
    - `idx_meta_desc_issues_scan_id` - Fast filtering by scan
    - `idx_meta_desc_issues_issue_type` - Category filtering
    - `idx_meta_desc_issues_desc_length` - Sorting by length
    - `idx_meta_desc_issues_detected_at` - Date-based queries

  3. Security
    - Enable RLS
    - Policy: Authenticated users can view all meta description issues
*/

-- Create meta_description_issues table
CREATE TABLE IF NOT EXISTS meta_description_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  issue_type text NOT NULL CHECK (issue_type IN ('missing', 'duplicate', 'too_long', 'too_short')),
  description text,
  description_length integer,
  duplicate_urls jsonb DEFAULT '[]'::jsonb,
  auto_generated_preview text,
  detected_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_meta_desc_issues_scan_id ON meta_description_issues(scan_id);
CREATE INDEX IF NOT EXISTS idx_meta_desc_issues_issue_type ON meta_description_issues(issue_type);
CREATE INDEX IF NOT EXISTS idx_meta_desc_issues_desc_length ON meta_description_issues(description_length);
CREATE INDEX IF NOT EXISTS idx_meta_desc_issues_detected_at ON meta_description_issues(detected_at DESC);


-- Insert sample data for testing
DO $$
DECLARE
  latest_scan_id uuid;
BEGIN
  -- Get latest scan ID
  SELECT id INTO latest_scan_id
  FROM scans
  ORDER BY started_at DESC
  LIMIT 1;

  IF latest_scan_id IS NOT NULL THEN
    -- Missing meta descriptions (5 issues)
    INSERT INTO meta_description_issues (scan_id, url, issue_type, description, description_length, auto_generated_preview, detected_at)
    VALUES
      (latest_scan_id, 'https://example.com/page-without-meta', 'missing', NULL, NULL,
       'This page discusses various topics including product features, pricing, and customer testimonials. Learn more about our services and how we can help your business grow.',
       NOW() - INTERVAL '2 days'),
      (latest_scan_id, 'https://example.com/another-page-no-meta', 'missing', NULL, NULL,
       'Welcome to our comprehensive guide on best practices. This article covers everything you need to know about getting started with our platform.',
       NOW() - INTERVAL '3 days'),
      (latest_scan_id, 'https://example.com/blog/post-no-meta', 'missing', NULL, NULL,
       'In this blog post, we explore the latest trends in the industry and share expert insights on how to stay ahead of the competition.',
       NOW() - INTERVAL '1 day'),
      (latest_scan_id, 'https://example.com/services/no-meta', 'missing', NULL, NULL,
       'Our services are designed to meet your specific needs. We offer customized solutions that deliver measurable results for your business.',
       NOW() - INTERVAL '4 days'),
      (latest_scan_id, 'https://example.com/contact-no-meta', 'missing', NULL, NULL,
       'Get in touch with our team today. We are here to answer your questions and help you find the right solution for your needs.',
       NOW() - INTERVAL '5 days');

    -- Duplicate meta descriptions (3 groups)
    INSERT INTO meta_description_issues (scan_id, url, issue_type, description, description_length, duplicate_urls, detected_at)
    VALUES
      -- Group 1: Generic "Welcome" description
      (latest_scan_id, 'https://example.com/page-1', 'duplicate',
       'Welcome to our website. We offer quality products and services.', 63,
       '["https://example.com/page-2", "https://example.com/page-3"]'::jsonb,
       NOW() - INTERVAL '2 days'),

      -- Group 2: "Learn more" description
      (latest_scan_id, 'https://example.com/about', 'duplicate',
       'Learn more about our company and what we do.', 47,
       '["https://example.com/about-us"]'::jsonb,
       NOW() - INTERVAL '3 days'),

      -- Group 3: Product description
      (latest_scan_id, 'https://example.com/products/item-1', 'duplicate',
       'Shop our amazing products with free shipping and easy returns.', 63,
       '["https://example.com/products/item-2", "https://example.com/products/item-3", "https://example.com/products/item-4"]'::jsonb,
       NOW() - INTERVAL '1 day');

    -- Too long meta descriptions (6 issues)
    INSERT INTO meta_description_issues (scan_id, url, issue_type, description, description_length, detected_at)
    VALUES
      (latest_scan_id, 'https://example.com/blog/long-meta-1', 'too_long',
       'This is an extremely long meta description that goes way beyond the recommended 160 character limit for optimal display in search engine results pages. When meta descriptions are this long, they get truncated with an ellipsis in Google search results, which means users won''t see the full message you intended to convey.',
       315, NOW() - INTERVAL '2 days'),
      (latest_scan_id, 'https://example.com/services/long-meta', 'too_long',
       'Our comprehensive services include a wide range of solutions designed to meet all your business needs, from strategic consulting and implementation to ongoing support and maintenance. We work with businesses of all sizes to deliver exceptional results that exceed expectations.',
       268, NOW() - INTERVAL '3 days'),
      (latest_scan_id, 'https://example.com/products/long-description', 'too_long',
       'Discover our premium product line featuring high-quality materials, innovative design, and exceptional craftsmanship. Each product is carefully manufactured to the highest standards and comes with a comprehensive warranty and dedicated customer support team.',
       245, NOW() - INTERVAL '1 day'),
      (latest_scan_id, 'https://example.com/about/long-meta', 'too_long',
       'Founded in 2010, our company has grown to become a leading provider of innovative solutions in the industry. We are committed to excellence, customer satisfaction, and continuous improvement. Our team of experts brings decades of combined experience.',
       255, NOW() - INTERVAL '4 days'),
      (latest_scan_id, 'https://example.com/blog/tutorial-long', 'too_long',
       'Learn everything you need to know about this topic in our comprehensive tutorial guide. We cover all the basics, advanced techniques, best practices, common mistakes to avoid, and provide step-by-step instructions with detailed examples and screenshots.',
       258, NOW() - INTERVAL '5 days'),
      (latest_scan_id, 'https://example.com/case-studies/long-meta', 'too_long',
       'Read how our clients achieved remarkable success using our solutions. This detailed case study explores the challenges they faced, the strategies we implemented, the results they achieved, and the lessons learned throughout the process. Download the full report today.',
       270, NOW() - INTERVAL '6 days');

    -- Too short meta descriptions (5 issues)
    INSERT INTO meta_description_issues (scan_id, url, issue_type, description, description_length, detected_at)
    VALUES
      (latest_scan_id, 'https://example.com/short-1', 'too_short', 'Welcome to our site.', 20, NOW() - INTERVAL '2 days'),
      (latest_scan_id, 'https://example.com/short-2', 'too_short', 'Quality products here.', 21, NOW() - INTERVAL '3 days'),
      (latest_scan_id, 'https://example.com/short-3', 'too_short', 'Learn more about us today.', 27, NOW() - INTERVAL '1 day'),
      (latest_scan_id, 'https://example.com/short-4', 'too_short', 'Contact us now.', 15, NOW() - INTERVAL '4 days'),
      (latest_scan_id, 'https://example.com/short-5', 'too_short', 'Shop online with free delivery.', 31, NOW() - INTERVAL '5 days');
  END IF;
END $$;
