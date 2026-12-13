/*
# Create public travel reviews

1. New Tables
- `travel_reviews`
- `id` (uuid, primary key): Unique identifier for each review.
- `name` (text): The reviewer's display name.
- `location` (text): Optional city or country shown with the review.
- `rating` (smallint): A whole-number service rating from 1 to 5.
- `message` (text): The review text displayed to future travelers.
- `created_at` (timestamptz): The time the review was submitted.

2. Data Rules
- Ratings must be between 1 and 5.
- Names must be 2 to 80 characters.
- Review messages must be 10 to 600 characters.
- Location is optional and limited to 80 characters.

3. Security Changes
- Row Level Security is enabled on `travel_reviews`.
- Anonymous and signed-in visitors can read published reviews and submit new reviews.
- Anonymous visitors cannot update or delete reviews.
- The table grants only SELECT and INSERT access to the public app roles.

4. Important Notes
- This is a single-tenant public website and does not require accounts.
- Reviews are intentionally shared so new visitors can see them.
- Update and delete policies are explicitly denied to prevent anonymous users from changing other travelers' submissions.
*/

CREATE TABLE IF NOT EXISTS public.travel_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 80),
  location text NOT NULL DEFAULT '' CHECK (char_length(location) <= 80),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message text NOT NULL CHECK (char_length(btrim(message)) BETWEEN 10 AND 600),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.travel_reviews ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.travel_reviews TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read travel reviews" ON public.travel_reviews;
CREATE POLICY "Public can read travel reviews"
ON public.travel_reviews FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can submit travel reviews" ON public.travel_reviews;
CREATE POLICY "Public can submit travel reviews"
ON public.travel_reviews FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(btrim(name)) BETWEEN 2 AND 80
  AND char_length(location) <= 80
  AND rating BETWEEN 1 AND 5
  AND char_length(btrim(message)) BETWEEN 10 AND 600
);

DROP POLICY IF EXISTS "Public cannot edit travel reviews" ON public.travel_reviews;
CREATE POLICY "Public cannot edit travel reviews"
ON public.travel_reviews FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "Public cannot delete travel reviews" ON public.travel_reviews;
CREATE POLICY "Public cannot delete travel reviews"
ON public.travel_reviews FOR DELETE
TO anon, authenticated
USING (false);

CREATE INDEX IF NOT EXISTS travel_reviews_created_at_idx
ON public.travel_reviews (created_at DESC);
