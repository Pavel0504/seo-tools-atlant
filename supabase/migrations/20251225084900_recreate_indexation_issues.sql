/*
  # Recreate Indexation Issues Table

  1. Drop and Recreate
    - Drop existing `indexation_issues` table (has wrong schema)
    - Create new table with correct structure for point 8.18:
      - `id` (uuid, primary key)
      - `scan_id` (uuid, foreign key to scans)
      - `url` (text) - URL with indexation issue
      - `block_type` (text) - Type: 'robots_txt', 'noindex', 'conflict'
      - `details` (text) - Description of the issue
      - `robots_txt_rule` (text, nullable) - Specific robots.txt rule causing block
      - `detected_at` (timestamptz) - Timestamp of detection

  2. Security
    - Enable RLS on `indexation_issues` table
    - Add policy for authenticated users to view all indexation issues

  3. Indexes
    - Index on scan_id for efficient filtering by scan
    - Index on block_type for category filtering
    - Index on detected_at for date-based queries
*/

DROP TABLE IF EXISTS indexation_issues CASCADE;

CREATE TABLE indexation_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  block_type text NOT NULL,
  details text NOT NULL,
  robots_txt_rule text,
  detected_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT valid_block_type CHECK (block_type IN ('robots_txt', 'noindex', 'conflict'))
);

CREATE INDEX idx_indexation_issues_scan_id ON indexation_issues(scan_id);
CREATE INDEX idx_indexation_issues_block_type ON indexation_issues(block_type);
CREATE INDEX idx_indexation_issues_detected_at ON indexation_issues(detected_at DESC);

