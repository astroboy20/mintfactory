import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface SubmissionHistoryItem {
  id: string;
  task_id: string;
  project_id: string;
  status: string | null;
  submission_content: string | null;
  founder_notes: string | null;
  ai_assistance: string | null;
  reviewer_feedback: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  created_at: string | null;
  task: {
    title: string;
    category: string;
  } | null;
  project: {
    name: string;
  } | null;
}

export function useSubmissionHistory(projectId?: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["submission-history", user?.id, projectId],
    queryFn: async () => {
      if (!user) return [];

      let query = supabase
        .from("task_submissions")
        .select(`
          id,
          task_id,
          project_id,
          status,
          submission_content,
          founder_notes,
          ai_assistance,
          reviewer_feedback,
          submitted_at,
          reviewed_at,
          created_at,
          sprint_tasks!task_submissions_task_id_fkey (
            title,
            category
          ),
          projects!task_submissions_project_id_fkey (
            name
          )
        `)
        .eq("founder_id", user.id)
        .order("submitted_at", { ascending: false });

      if (projectId) {
        query = query.eq("project_id", projectId);
      }

      const { data, error } = await query;

      if (error) throw error;

      return (data || []).map((item: any) => ({
        ...item,
        task: item.sprint_tasks,
        project: item.projects,
      })) as SubmissionHistoryItem[];
    },
    enabled: !!user,
  });
}
