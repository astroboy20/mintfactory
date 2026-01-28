import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface TaskSubmission {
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
  created_at: string;
  updated_at: string;
}

export function useTaskSubmissions(projectId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["task_submissions", projectId],
    queryFn: async () => {
      if (!projectId || !user) return [];

      const { data, error } = await supabase
        .from("task_submissions")
        .select("*")
        .eq("project_id", projectId)
        .order("submitted_at", { ascending: false });

      if (error) throw error;
      return data as TaskSubmission[];
    },
    enabled: !!projectId && !!user,
  });
}

export function useSubmitTaskForReview() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      taskId,
      projectId,
      taskTitle,
      taskCategory,
      aiAssistance,
      founderNotes,
      projectName,
      projectDescription,
    }: {
      taskId: string;
      projectId: string;
      taskTitle: string;
      taskCategory: string;
      aiAssistance: string | null;
      founderNotes: string | null;
      projectName: string;
      projectDescription: string | null;
    }) => {
      if (!user) throw new Error("Not authenticated");

      // Create submission
      const { data, error } = await supabase
        .from("task_submissions")
        .insert({
          task_id: taskId,
          project_id: projectId,
          founder_id: user.id,
          ai_assistance: aiAssistance,
          founder_notes: founderNotes,
          submission_content: `${aiAssistance || ""}\n\n---\nFounder Notes:\n${founderNotes || ""}`,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      // Update the task to mark it as submitted
      await supabase
        .from("sprint_tasks")
        .update({
          submitted_for_review: true,
          ai_assistance: aiAssistance,
          founder_notes: founderNotes,
          submitted_at: new Date().toISOString(),
          review_status: "pending",
        })
        .eq("id", taskId);

      // Trigger AI vetting
      const { data: vetResult, error: vetError } = await supabase.functions.invoke("vet-task", {
        body: {
          submissionId: data.id,
          taskId,
          projectId,
          taskTitle,
          taskCategory,
          founderNotes,
          aiAssistance,
          projectName,
          projectDescription,
        },
      });

      if (vetError) {
        console.error("AI vetting error:", vetError);
        // Don't throw - the submission was created, vetting just failed
      }

      return { submission: data as TaskSubmission, vetResult };
    },
    onSuccess: ({ submission }) => {
      queryClient.invalidateQueries({ queryKey: ["task_submissions", submission.project_id] });
      queryClient.invalidateQueries({ queryKey: ["sprint_tasks", submission.project_id] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useSaveTaskNotes() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      taskId,
      projectId,
      aiAssistance,
      founderNotes,
    }: {
      taskId: string;
      projectId: string;
      aiAssistance: string | null;
      founderNotes: string | null;
    }) => {
      const { data, error } = await supabase
        .from("sprint_tasks")
        .update({
          ai_assistance: aiAssistance,
          founder_notes: founderNotes,
        })
        .eq("id", taskId)
        .select()
        .single();

      if (error) throw error;
      return { data, projectId };
    },
    onSuccess: ({ projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["sprint_tasks", projectId] });
    },
  });
}
