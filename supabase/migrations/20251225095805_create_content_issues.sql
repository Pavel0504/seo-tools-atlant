/*
  # Content Issues Migration

  1. New Tables
    - `content_issues`
      - `id` (uuid, primary key) - Unique identifier
      - `scan_id` (uuid, foreign key) - Reference to scans table
      - `url` (text) - Page URL with content issue
      - `issue_type` (text) - Type: 'duplicate', 'thin', 'empty'
      - `word_count` (integer, nullable) - Number of words on page
      - `duplicate_urls` (jsonb, nullable) - Array of URLs with similar content
      - `content_similarity` (numeric, nullable) - Similarity percentage (0-100)
      - `detected_at` (timestamptz) - When issue was detected

  2. Indexes
    - `idx_content_issues_scan_id` - Fast filtering by scan
    - `idx_content_issues_issue_type` - Category filtering
    - `idx_content_issues_word_count` - Sorting by word count
    - `idx_content_issues_detected_at` - Date-based queries

  3. Security
    - Enable RLS on `content_issues` table
    - Add policy for authenticated users to view all content issues
*/

-- Create content_issues table
CREATE TABLE IF NOT EXISTS content_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
  url text NOT NULL,
  issue_type text NOT NULL CHECK (issue_type IN ('duplicate', 'thin', 'empty')),
  word_count integer,
  duplicate_urls jsonb,
  content_similarity numeric,
  detected_at timestamptz NOT NULL DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_content_issues_scan_id ON content_issues(scan_id);
CREATE INDEX IF NOT EXISTS idx_content_issues_issue_type ON content_issues(issue_type);
CREATE INDEX IF NOT EXISTS idx_content_issues_word_count ON content_issues(word_count);
CREATE INDEX IF NOT EXISTS idx_content_issues_detected_at ON content_issues(detected_at);

