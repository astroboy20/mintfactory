import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import type { Tables } from "@/integrations/supabase/types";

export type TesterScore = Tables<"tester_scores">;

export function useTesterScore() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["tester_score", user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from("tester_scores")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          // No score found, create one
          const { data: newScore, error: insertError } = await supabase
            .from("tester_scores")
            .insert({ user_id: user.id })
            .select()
            .single();
          
          if (insertError) throw insertError;
          return newScore as TesterScore;
        }
        throw error;
      }
      return data as TesterScore;
    },
    enabled: !!user,
  });
}

export function useUpdateTesterScore() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (updates: {
      scoreToAdd: number;
      testsCompleted?: number;
      reviewsSubmitted?: number;
      bugsReported?: number;
    }) => {
      if (!user) throw new Error("Not authenticated");

      // First get current score
      const { data: current } = await supabase
        .from("tester_scores")
        .select("*")
        .eq("user_id", user.id)
        .single();

      const newTotalScore = (current?.total_score ?? 0) + updates.scoreToAdd;
      const newTestsCompleted = (current?.tests_completed ?? 0) + (updates.testsCompleted ?? 0);
      const newReviewsSubmitted = (current?.reviews_submitted ?? 0) + (updates.reviewsSubmitted ?? 0);
      const newBugsReported = (current?.bugs_reported ?? 0) + (updates.bugsReported ?? 0);

      // Calculate level
      const { data: levelData } = await supabase.rpc('get_tester_level', { score: newTotalScore });
      const newLevel = levelData ?? 'Rookie';

      const { error } = await supabase
        .from("tester_scores")
        .update({
          total_score: newTotalScore,
          tests_completed: newTestsCompleted,
          reviews_submitted: newReviewsSubmitted,
          bugs_reported: newBugsReported,
          level: newLevel,
        })
        .eq("user_id", user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tester_score"] });
    },
  });
}

export function getTesterLevelColor(level: string): string {
  const colors: Record<string, string> = {
    'Rookie': 'text-muted-foreground',
    'Apprentice': 'text-blue-500',
    'Rising': 'text-green-500',
    'Pro': 'text-purple-500',
    'Expert': 'text-orange-500',
    'Elite': 'text-pink-500',
    'Legend': 'text-yellow-500',
  };
  return colors[level] ?? 'text-muted-foreground';
}

export function getTesterLevelProgress(level: string, score: number): { current: number; next: number; nextLevel: string } {
  const thresholds = [
    { level: 'Rookie', min: 0, next: 100 },
    { level: 'Apprentice', min: 100, next: 500 },
    { level: 'Rising', min: 500, next: 1000 },
    { level: 'Pro', min: 1000, next: 2500 },
    { level: 'Expert', min: 2500, next: 5000 },
    { level: 'Elite', min: 5000, next: 10000 },
    { level: 'Legend', min: 10000, next: 10000 },
  ];
  
  const currentTier = thresholds.find(t => t.level === level) ?? thresholds[0];
  const nextTierIndex = thresholds.findIndex(t => t.level === level) + 1;
  const nextTier = thresholds[nextTierIndex] ?? thresholds[thresholds.length - 1];
  
  return {
    current: score - currentTier.min,
    next: currentTier.next - currentTier.min,
    nextLevel: nextTier.level,
  };
}
