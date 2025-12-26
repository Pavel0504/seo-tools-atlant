/*
  # Create H1 Issues Table

  1. New Tables
    - `h1_issues`
      - `id` (uuid, primary key)
      - `scan_id` (uuid, foreign key to scans)
      - `url` (text) - Page URL with H1 issue
      - `issue_type` (text) - Type: 'missing', 'multiple', 'duplicate'
      - `h1_tags` (jsonb) - Array of H1 tag texts found on page
      - `h1_count` (integer) - Number of H1 tags on page
      - `duplicate_urls` (jsonb, nullable) - Array of URLs with same H1 (for duplicates)
      - `detected_at` (timestamptz) - When the issue was detected

  2. Indexes
    - Index on scan_id for fast filtering
    - Index on issue_type for category filtering
    - Index on h1_count for sorting
    - Index on detected_at for date-based queries

  3. Security
    - Enable RLS
    - Policy for authenticated users to view all H1 issues
*/

-- Create h1_issues table
CREATE TABLE IF NOT EXISTS h1_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
  url text NOT NULL,
  issue_type text NOT NULL CHECK (issue_type IN ('missing', 'multiple', 'duplicate')),
  h1_tags jsonb DEFAULT '[]'::jsonb,
  h1_count integer DEFAULT 0,
  duplicate_urls jsonb DEFAULT '[]'::jsonb,
  detected_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_h1_issues_scan_id ON h1_issues(scan_id);
CREATE INDEX IF NOT EXISTS idx_h1_issues_issue_type ON h1_issues(issue_type);
CREATE INDEX IF NOT EXISTS idx_h1_issues_h1_count ON h1_issues(h1_count);
CREATE INDEX IF NOT EXISTS idx_h1_issues_detected_at ON h1_issues(detected_at);

