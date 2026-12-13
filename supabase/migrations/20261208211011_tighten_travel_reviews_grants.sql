/*
# Restrict travel review permissions

1. Modified Tables
- `travel_reviews`: Remove UPDATE and DELETE privileges from the public app roles.

2. Security Changes
- `anon` and `authenticated` keep only SELECT and INSERT access.
- Existing row-level security policies already prevent edits and deletions; this change also removes the table privileges so those operations cannot be reached through the Data API.

3. Important Notes
- Visitors can continue reading all shared reviews.
- Visitors can continue submitting a new review with a 1-to-5 rating.
- No review data is removed or changed by this migration.
*/

REVOKE UPDATE, DELETE ON public.travel_reviews FROM anon, authenticated;
GRANT SELECT, INSERT ON public.travel_reviews TO anon, authenticated;
