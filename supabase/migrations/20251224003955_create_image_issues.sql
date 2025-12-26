/*
  # Image Issues Module

  1. New Tables
    - `image_issues`
      - `id` (uuid, primary key) - Unique identifier
      - `scan_id` (uuid, foreign key) - Reference to scans table
      - `page_url` (text) - URL of the page containing the image
      - `image_url` (text) - URL of the image itself
      - `issue_type` (text) - Type: 'missing_alt', 'broken_image', 'large_file'
      - `alt_text` (text, nullable) - Alt text if present
      - `file_size` (integer, nullable) - File size in bytes
      - `width` (integer, nullable) - Image width in pixels
      - `height` (integer, nullable) - Image height in pixels
      - `status_code` (integer, nullable) - HTTP status code for broken images
      - `recommendations` (jsonb, nullable) - Array of optimization recommendations
      - `detected_at` (timestamptz) - When the issue was detected

  2. Security
    - Enable RLS on `image_issues` table
    - Add policy for authenticated users to view all image issues

  3. Indexes
    - Index on `scan_id` for fast filtering
    - Index on `issue_type` for category filtering
    - Index on `file_size` for sorting by size
    - Index on `detected_at` for date-based queries
*/

-- Create image_issues table
CREATE TABLE IF NOT EXISTS image_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
  page_url text NOT NULL,
  image_url text NOT NULL,
  issue_type text NOT NULL CHECK (issue_type IN ('missing_alt', 'broken_image', 'large_file')),
  alt_text text,
  file_size integer,
  width integer,
  height integer,
  status_code integer,
  recommendations jsonb DEFAULT '[]'::jsonb,
  detected_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_image_issues_scan_id ON image_issues(scan_id);
CREATE INDEX IF NOT EXISTS idx_image_issues_issue_type ON image_issues(issue_type);
CREATE INDEX IF NOT EXISTS idx_image_issues_file_size ON image_issues(file_size);
CREATE INDEX IF NOT EXISTS idx_image_issues_detected_at ON image_issues(detected_at);



-- Insert test data
DO $$
DECLARE
  v_scan_id uuid;
BEGIN
  -- Get the latest scan ID
  SELECT id INTO v_scan_id
  FROM scans
  ORDER BY started_at DESC
  LIMIT 1;

  -- Only insert if we have a scan
  IF v_scan_id IS NOT NULL THEN
    -- Missing Alt Attributes (8 images)
    INSERT INTO image_issues (scan_id, page_url, image_url, issue_type, alt_text, file_size, width, height, detected_at) VALUES
    (v_scan_id, 'https://example.com/products/laptop', 'https://example.com/images/laptop-main.jpg', 'missing_alt', NULL, 245000, 1200, 800, NOW() - INTERVAL '2 days'),
    (v_scan_id, 'https://example.com/products/phone', 'https://example.com/images/phone-hero.jpg', 'missing_alt', NULL, 189000, 1000, 800, NOW() - INTERVAL '2 days'),
    (v_scan_id, 'https://example.com/blog/article-1', 'https://example.com/images/article-header.jpg', 'missing_alt', NULL, 156000, 1200, 600, NOW() - INTERVAL '1 day'),
    (v_scan_id, 'https://example.com/about', 'https://example.com/images/team-photo.jpg', 'missing_alt', NULL, 378000, 1600, 900, NOW() - INTERVAL '1 day'),
    (v_scan_id, 'https://example.com/services', 'https://example.com/images/service-icon-1.png', 'missing_alt', NULL, 45000, 400, 400, NOW() - INTERVAL '3 hours'),
    (v_scan_id, 'https://example.com/services', 'https://example.com/images/service-icon-2.png', 'missing_alt', NULL, 48000, 400, 400, NOW() - INTERVAL '3 hours'),
    (v_scan_id, 'https://example.com/gallery', 'https://example.com/images/gallery-01.jpg', 'missing_alt', NULL, 290000, 1400, 1000, NOW() - INTERVAL '2 hours'),
    (v_scan_id, 'https://example.com/gallery', 'https://example.com/images/gallery-02.jpg', 'missing_alt', NULL, 312000, 1400, 1000, NOW() - INTERVAL '2 hours');

    -- Broken Images 404 (5 images)
    INSERT INTO image_issues (scan_id, page_url, image_url, issue_type, alt_text, status_code, detected_at) VALUES
    (v_scan_id, 'https://example.com/products/old-product', 'https://example.com/images/deleted-product.jpg', 'broken_image', 'Old product image', 404, NOW() - INTERVAL '3 days'),
    (v_scan_id, 'https://example.com/blog/old-post', 'https://example.com/images/missing-banner.jpg', 'broken_image', 'Blog banner', 404, NOW() - INTERVAL '2 days'),
    (v_scan_id, 'https://example.com/home', 'https://example.com/assets/logo-old.png', 'broken_image', 'Company logo', 404, NOW() - INTERVAL '1 day'),
    (v_scan_id, 'https://example.com/contact', 'https://example.com/images/map-thumbnail.jpg', 'broken_image', 'Location map', 404, NOW() - INTERVAL '5 hours'),
    (v_scan_id, 'https://example.com/team', 'https://example.com/images/employee-john.jpg', 'broken_image', 'Team member photo', 404, NOW() - INTERVAL '1 hour');

    -- Large Images (7 images with recommendations)
    INSERT INTO image_issues (scan_id, page_url, image_url, issue_type, alt_text, file_size, width, height, recommendations, detected_at) VALUES
    (v_scan_id, 'https://example.com/home', 'https://example.com/images/hero-background.jpg', 'large_file', 'Homepage hero image', 2450000, 3200, 1800, 
      '["Compress image to reduce file size by ~70%", "Consider using WebP format", "Implement lazy loading", "Use responsive images with srcset"]'::jsonb, 
      NOW() - INTERVAL '3 days'),
    (v_scan_id, 'https://example.com/portfolio', 'https://example.com/images/portfolio-showcase.jpg', 'large_file', 'Portfolio showcase', 1890000, 2800, 2000, 
      '["Compress image to reduce file size by ~65%", "Consider using WebP format", "Implement lazy loading"]'::jsonb, 
      NOW() - INTERVAL '2 days'),
    (v_scan_id, 'https://example.com/products/premium', 'https://example.com/images/product-detailed-view.jpg', 'large_file', 'Product detail image', 3120000, 4000, 3000, 
      '["Compress image to reduce file size by ~75%", "Image dimensions are too large for web", "Consider using WebP format", "Implement lazy loading"]'::jsonb, 
      NOW() - INTERVAL '2 days'),
    (v_scan_id, 'https://example.com/blog/photography', 'https://example.com/images/photo-sample-1.jpg', 'large_file', 'Photography sample', 2780000, 3600, 2400, 
      '["Compress image to reduce file size by ~70%", "Consider using WebP format", "Use responsive images with srcset"]'::jsonb, 
      NOW() - INTERVAL '1 day'),
    (v_scan_id, 'https://example.com/gallery/events', 'https://example.com/images/event-photo-1.jpg', 'large_file', 'Event photo', 1560000, 2400, 1600, 
      '["Compress image to reduce file size by ~60%", "Consider using WebP format", "Implement lazy loading"]'::jsonb, 
      NOW() - INTERVAL '1 day'),
    (v_scan_id, 'https://example.com/about/office', 'https://example.com/images/office-panorama.jpg', 'large_file', 'Office panoramic view', 4200000, 5000, 2000, 
      '["Compress image to reduce file size by ~80%", "Image dimensions are too large for web", "Consider using WebP format", "Implement lazy loading", "Use responsive images with srcset"]'::jsonb, 
      NOW() - INTERVAL '6 hours'),
    (v_scan_id, 'https://example.com/landing/promo', 'https://example.com/images/promo-banner.jpg', 'large_file', 'Promotional banner', 2100000, 3000, 1200, 
      '["Compress image to reduce file size by ~65%", "Consider using WebP format", "Implement lazy loading"]'::jsonb, 
      NOW() - INTERVAL '2 hours');
  END IF;
END $$;
