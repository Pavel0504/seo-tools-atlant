/*
  # Update Redirect Chains Table
  
  ## Changes
  - Add `url` column for the starting URL of the redirect chain
  - This allows easier filtering and display of the chain's origin
  
  ## Notes
  - Existing data will have NULL for this field
  - Future data should populate this field with the first URL in the chain
*/

-- Add url column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'redirect_chains' AND column_name = 'url'
  ) THEN
    ALTER TABLE redirect_chains ADD COLUMN url text;
  END IF;
END $$;