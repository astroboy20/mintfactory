import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ProjectAnalytics {
  totalReviews: number;
  averageRating: number;
  averageUsability: number;
  ratingDistribution: { rating: number; count: number }[];
  bugCategories: { category: string; count: number }[];
  recentFeedback: {
    id: string;
    rating: number | null;
    usability_score: number | null;
    feedback: string | null;
    created_at: string;
  }[];
  applicationStats: {
    total: number;
    pending: number;
    accepted: number;
    completed: number;
  };
}

export function useProjectAnalytics(projectId: string | undefined) {
  return useQuery({
    queryKey: ["project-analytics", projectId],
    queryFn: async (): Promise<ProjectAnalytics> => {
      if (!projectId) {
        return {
          totalReviews: 0,
          averageRating: 0,
          averageUsability: 0,
          ratingDistribution: [],
          bugCategories: [],
          recentFeedback: [],
          applicationStats: { total: 0, pending: 0, accepted: 0, completed: 0 },
        };
      }

      // Fetch reviews
      const { data: reviews, error: reviewsError } = await supabase
        .from("test_reviews")
        .select("id, rating, usability_score, feedback, bugs_found, created_at")
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (reviewsError) throw reviewsError;

      // Fetch applications
      const { data: applications, error: appsError } = await supabase
        .from("test_applications")
        .select("status")
        .eq("project_id", projectId);

      if (appsError) throw appsError;

      // Calculate statistics
      const totalReviews = reviews?.length ?? 0;
      
      const validRatings = reviews?.filter((r) => r.rating !== null) ?? [];
      const averageRating = validRatings.length > 0
        ? validRatings.reduce((sum, r) => sum + (r.rating ?? 0), 0) / validRatings.length
        : 0;

      const validUsability = reviews?.filter((r) => r.usability_score !== null) ?? [];
      const averageUsability = validUsability.length > 0
        ? validUsability.reduce((sum, r) => sum + (r.usability_score ?? 0), 0) / validUsability.length
        : 0;

      // Rating distribution
      const ratingCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      validRatings.forEach((r) => {
        if (r.rating && ratingCounts[r.rating] !== undefined) {
          ratingCounts[r.rating]++;
        }
      });
      const ratingDistribution = Object.entries(ratingCounts).map(([rating, count]) => ({
        rating: parseInt(rating),
        count,
      }));

      // Bug categories
      const bugCategoryMap: Record<string, number> = {};
      reviews?.forEach((r) => {
        if (r.bugs_found && Array.isArray(r.bugs_found)) {
          r.bugs_found.forEach((bug: string) => {
            // Categorize bugs by first word or common keywords
            const category = categorizeBug(bug);
            bugCategoryMap[category] = (bugCategoryMap[category] || 0) + 1;
          });
        }
      });
      const bugCategories = Object.entries(bugCategoryMap)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

      // Application stats
      const applicationStats = {
        total: applications?.length ?? 0,
        pending: applications?.filter((a) => a.status === "applied").length ?? 0,
        accepted: applications?.filter((a) => a.status === "accepted" || a.status === "in_progress").length ?? 0,
        completed: applications?.filter((a) => a.status === "completed").length ?? 0,
      };

      return {
        totalReviews,
        averageRating: Math.round(averageRating * 10) / 10,
        averageUsability: Math.round(averageUsability * 10) / 10,
        ratingDistribution,
        bugCategories,
        recentFeedback: reviews?.slice(0, 5).map((r) => ({
          id: r.id,
          rating: r.rating,
          usability_score: r.usability_score,
          feedback: r.feedback,
          created_at: r.created_at,
        })) ?? [],
        applicationStats,
      };
    },
    enabled: !!projectId,
  });
}

function categorizeBug(bug: string): string {
  const lowerBug = bug.toLowerCase();
  
  if (lowerBug.includes("ui") || lowerBug.includes("design") || lowerBug.includes("style") || lowerBug.includes("layout")) {
    return "UI/Design";
  }
  if (lowerBug.includes("performance") || lowerBug.includes("slow") || lowerBug.includes("lag")) {
    return "Performance";
  }
  if (lowerBug.includes("crash") || lowerBug.includes("error") || lowerBug.includes("broken")) {
    return "Crashes/Errors";
  }
  if (lowerBug.includes("navigation") || lowerBug.includes("link") || lowerBug.includes("button")) {
    return "Navigation";
  }
  if (lowerBug.includes("data") || lowerBug.includes("save") || lowerBug.includes("load")) {
    return "Data Issues";
  }
  if (lowerBug.includes("mobile") || lowerBug.includes("responsive")) {
    return "Mobile/Responsive";
  }
  
  return "Other";
}
