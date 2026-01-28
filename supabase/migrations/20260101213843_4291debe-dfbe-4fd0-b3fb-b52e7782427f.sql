-- Add policy for leaderboard visibility (all authenticated users can view tester scores for ranking)
CREATE POLICY "Authenticated users can view all tester scores for leaderboard"
ON public.tester_scores
FOR SELECT
TO authenticated
USING (true);

-- Add policy for founders to view profiles of applicants
CREATE POLICY "Authenticated users can view profiles for leaderboard"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);