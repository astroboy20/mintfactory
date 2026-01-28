import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useUpdateTesterScore } from "./useTesterScore";
import type { Tables } from "@/integrations/supabase/types";

export type TestReview = Tables<"test_reviews">;

export function useTestReviews(projectId: string | undefined) {
  return useQuery({
    queryKey: ["test_reviews", projectId],
    queryFn: async () => {
      if (!projectId) return [];

      const { data, error } = await supabase
        .from("test_reviews")
        .select("*")
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as TestReview[];
    },
    enabled: !!projectId,
  });
}

interface SubmitReviewParams {
  applicationId: string;
  projectId: string;
  rating: number;
  usabilityScore: number;
  feedback: string;
  bugsFound: string[];
  suggestions: string;
}

export function useSubmitReview() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const updateTesterScore = useUpdateTesterScore();

  return useMutation({
    mutationFn: async (params: SubmitReviewParams) => {
      if (!user) throw new Error("Not authenticated");

      // Submit the review
      const { error: reviewError } = await supabase
        .from("test_reviews")
        .insert({
          application_id: params.applicationId,
          project_id: params.projectId,
          tester_id: user.id,
          rating: params.rating,
          usability_score: params.usabilityScore,
          feedback: params.feedback,
          bugs_found: params.bugsFound,
          suggestions: params.suggestions,
        });

      if (reviewError) throw reviewError;

      // Calculate score earned
      let scoreEarned = 50; // Base score for completing a review
      scoreEarned += params.bugsFound.length * 10; // 10 points per bug found
      scoreEarned += params.feedback.length > 100 ? 20 : 0; // Bonus for detailed feedback
      scoreEarned += params.suggestions.length > 50 ? 15 : 0; // Bonus for suggestions

      // Update application status
      const { error: applicationError } = await supabase
        .from("test_applications")
        .update({
          status: "completed",
          completed_at: new Date().toISOString(),
          score_earned: scoreEarned,
        })
        .eq("id", params.applicationId);

      if (applicationError) throw applicationError;

      // Update tester score
      await updateTesterScore.mutateAsync({
        scoreToAdd: scoreEarned,
        testsCompleted: 1,
        reviewsSubmitted: 1,
        bugsReported: params.bugsFound.length,
      });

      return scoreEarned;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my_test_applications"] });
    },
  });
}
