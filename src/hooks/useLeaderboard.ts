import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface LeaderboardEntry {
  id: string;
  user_id: string;
  total_score: number;
  level: string;
  tests_completed: number;
  reviews_submitted: number;
  bugs_reported: number;
  profile?: {
    full_name: string | null;
    avatar_url: string | null;
  };
}

export function useLeaderboard(limit = 20) {
  return useQuery({
    queryKey: ["leaderboard", limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tester_scores")
        .select(`
          id,
          user_id,
          total_score,
          level,
          tests_completed,
          reviews_submitted,
          bugs_reported
        `)
        .order("total_score", { ascending: false })
        .limit(limit);

      if (error) throw error;

      // Fetch profiles for each user
      const userIds = data.map((entry) => entry.user_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .in("id", userIds);

      const profileMap = new Map(profiles?.map((p) => [p.id, p]) || []);

      return data.map((entry) => ({
        ...entry,
        profile: profileMap.get(entry.user_id) || null,
      })) as LeaderboardEntry[];
    },
  });
}
