-- Fix security definer view by recreating it properly with SECURITY INVOKER
DROP VIEW IF EXISTS public.leaderboard_profiles;

CREATE VIEW public.leaderboard_profiles 
WITH (security_invoker = true) AS
SELECT 
  p.id,
  p.full_name,
  p.avatar_url,
  ts.total_score,
  ts.level,
  ts.tests_completed,
  ts.reviews_submitted,
  ts.bugs_reported
FROM public.profiles p
LEFT JOIN public.tester_scores ts ON p.id = ts.user_id;

-- Grant access to authenticated users
GRANT SELECT ON public.leaderboard_profiles TO authenticated;