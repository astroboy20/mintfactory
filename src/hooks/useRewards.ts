import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import type { Tables } from "@/integrations/supabase/types";

export type Reward = Tables<"rewards">;
export type RewardRedemption = Tables<"reward_redemptions">;

export function useRewards() {
  return useQuery({
    queryKey: ["rewards"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rewards")
        .select("*")
        .eq("is_active", true)
        .order("score_cost", { ascending: true });

      if (error) throw error;
      return data as Reward[];
    },
  });
}

export function useMyRedemptions() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["my_redemptions", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("reward_redemptions")
        .select(`
          *,
          reward:rewards(*)
        `)
        .eq("user_id", user.id)
        .order("redeemed_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useRedeemReward() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ rewardId, scoreCost }: { rewardId: string; scoreCost: number }) => {
      if (!user) throw new Error("Not authenticated");

      // First, check if user has enough score
      const { data: testerScore } = await supabase
        .from("tester_scores")
        .select("total_score")
        .eq("user_id", user.id)
        .single();

      if (!testerScore || testerScore.total_score < scoreCost) {
        throw new Error("Insufficient MintScore");
      }

      // Create redemption
      const { error: redemptionError } = await supabase
        .from("reward_redemptions")
        .insert({
          user_id: user.id,
          reward_id: rewardId,
          score_spent: scoreCost,
        });

      if (redemptionError) throw redemptionError;

      // Deduct score
      const { error: updateError } = await supabase
        .from("tester_scores")
        .update({
          total_score: testerScore.total_score - scoreCost,
        })
        .eq("user_id", user.id);

      if (updateError) throw updateError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tester_score"] });
      queryClient.invalidateQueries({ queryKey: ["my_redemptions"] });
      queryClient.invalidateQueries({ queryKey: ["rewards"] });
    },
  });
}

export function getRewardTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    cash: "💵",
    merch: "👕",
    internship: "💼",
    gift_card: "🎁",
    exclusive_access: "🔑",
    badge: "🏆",
  };
  return icons[type] ?? "🎁";
}

export function getRewardTypeColor(type: string): string {
  const colors: Record<string, string> = {
    cash: "bg-green-500/10 text-green-500 border-green-500/20",
    merch: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    internship: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    gift_card: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    exclusive_access: "bg-pink-500/10 text-pink-500 border-pink-500/20",
    badge: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  };
  return colors[type] ?? "bg-muted text-muted-foreground";
}
