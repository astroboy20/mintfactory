import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface AdminSubmission {
  id: string;
  task_id: string;
  project_id: string;
  founder_id: string;
  ai_assistance: string | null;
  founder_notes: string | null;
  submission_content: string | null;
  status: "pending" | "approved" | "rejected" | "revision_needed";
  reviewer_feedback: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  // Joined data
  task?: {
    title: string;
    description: string | null;
    category: string;
  };
  project?: {
    name: string;
    founder_id: string;
  };
  founder?: {
    full_name: string | null;
    email: string | null;
  };
}

export function useAdminSubmissions() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["admin_submissions"],
    queryFn: async () => {
      if (!user) return [];

      // Get all pending submissions with related data
      const { data: submissions, error } = await supabase
        .from("task_submissions")
        .select(`
          *,
          task:sprint_tasks!task_id(title, description, category),
          project:projects!project_id(name, founder_id)
        `)
        .order("submitted_at", { ascending: false });

      if (error) throw error;

      // Fetch founder profiles
      const founderIds = [...new Set(submissions?.map(s => s.founder_id) || [])];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", founderIds);

      const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

      return submissions?.map(s => ({
        ...s,
        founder: profileMap.get(s.founder_id) || null,
      })) as AdminSubmission[];
    },
    enabled: !!user,
  });
}

export function useReviewSubmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      submissionId,
      taskId,
      projectId,
      status,
      feedback,
    }: {
      submissionId: string;
      taskId: string;
      projectId: string;
      status: "approved" | "rejected" | "revision_needed";
      feedback: string;
    }) => {
      // Update the submission
      const { error: submissionError } = await supabase
        .from("task_submissions")
        .update({
          status,
          reviewer_feedback: feedback,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", submissionId);

      if (submissionError) throw submissionError;

      // Update the task
      const taskUpdate: Record<string, unknown> = {
        review_status: status,
        reviewer_feedback: feedback,
        reviewed_at: new Date().toISOString(),
      };

      // If approved, mark task as completed
      if (status === "approved") {
        taskUpdate.status = "completed";
        taskUpdate.completed_at = new Date().toISOString();
      }

      const { error: taskError } = await supabase
        .from("sprint_tasks")
        .update(taskUpdate)
        .eq("id", taskId);

      if (taskError) throw taskError;

      // If approved, update the project's mint score
      if (status === "approved") {
        // Get current project data
        const { data: project } = await supabase
          .from("projects")
          .select("mint_score")
          .eq("id", projectId)
          .single();

        // Count total and completed tasks for the project
        const { count: totalTasks } = await supabase
          .from("sprint_tasks")
          .select("*", { count: "exact", head: true })
          .eq("project_id", projectId);

        const { count: completedTasks } = await supabase
          .from("sprint_tasks")
          .select("*", { count: "exact", head: true })
          .eq("project_id", projectId)
          .eq("status", "completed");

        // Calculate new mint score based on completed tasks
        const newScore = totalTasks && totalTasks > 0 
          ? Math.round(((completedTasks || 0) / totalTasks) * 100)
          : project?.mint_score || 0;

        await supabase
          .from("projects")
          .update({ 
            mint_score: newScore,
            progress_percentage: newScore,
          })
          .eq("id", projectId);
      }

      return { submissionId, status };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_submissions"] });
      queryClient.invalidateQueries({ queryKey: ["task_submissions"] });
      queryClient.invalidateQueries({ queryKey: ["sprint_tasks"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}
