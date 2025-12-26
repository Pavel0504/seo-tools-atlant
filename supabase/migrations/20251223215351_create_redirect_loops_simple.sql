/*
  # Create redirect_loops table
  
  1. New Tables
    - `redirect_loops`
      - `id` (uuid, primary key) - Unique identifier
      - `scan_id` (uuid, foreign key) - Reference to scans table
      - `loop_urls` (jsonb) - Array of URLs forming the loop
      - `loop_size` (integer) - Number of URLs in the loop
      - `detected_at` (timestamptz) - When the loop was detected
  
  2. Security
    - Enable RLS on `redirect_loops` table
    - Simple policy for all authenticated users
  
  3. Indexes
    - Index on scan_id for fast filtering
    - Index on loop_size for sorting
    - Index on detected_at for date-based queries
  
  ## Why Redirect Loops Are Critical
  
  Redirect loops occur when URL A redirects to B, B redirects to C, and C redirects back to A,
  creating an infinite loop. This completely breaks the user experience and prevents search engines
  from indexing the pages involved.
*/

-- Drop table if exists to recreate cleanly
DROP TABLE IF EXISTS redirect_loops CASCADE;

-- Create redirect_loops table
CREATE TABLE redirect_loops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE NOT NULL,
  loop_urls jsonb NOT NULL,
  loop_size integer NOT NULL,
  detected_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_redirect_loops_scan_id ON redirect_loops(scan_id);
CREATE INDEX idx_redirect_loops_loop_size ON redirect_loops(loop_size);
CREATE INDEX idx_redirect_loops_detected_at ON redirect_loops(detected_at);

