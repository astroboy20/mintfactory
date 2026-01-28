import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ApplicationWithDetails {
  id: string;
  project_id: string;
  tester_id: string;
  status: string;
  applied_at: string;
  accepted_at: string | null;
  profile?: {
    full_name: string | null;
    email: string | null;
    avatar_url: string | null;
  };
  tester_score?: {
    total_score: number;
    level: string;
    tests_completed: number;
  };
}

export function useProjectApplications(projectId: string | undefined) {
  return useQuery({
    queryKey: ["project-applications", projectId],
    queryFn: async () => {
      if (!projectId) return [];

      const { data, error } = await supabase
        .from("test_applications")
        .select("*")
        .eq("project_id", projectId)
        .order("applied_at", { ascending: false });

      if (error) throw error;

      // Fetch profiles and scores for testers
      const testerIds = data.map((app) => app.tester_id);
      
      const [profilesRes, scoresRes] = await Promise.all([
        supabase.from("profiles").select("id, full_name, email, avatar_url").in("id", testerIds),
        supabase.from("tester_scores").select("user_id, total_score, level, tests_completed").in("user_id", testerIds),
      ]);

      const profileMap = new Map(profilesRes.data?.map((p) => [p.id, p]) || []);
      const scoreMap = new Map(scoresRes.data?.map((s) => [s.user_id, s]) || []);

      return data.map((app) => ({
        ...app,
        profile: profileMap.get(app.tester_id) || null,
        tester_score: scoreMap.get(app.tester_id) || null,
      })) as ApplicationWithDetails[];
    },
    enabled: !!projectId,
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      applicationId,
      status,
      projectId,
    }: {
      applicationId: string;
      status: "accepted" | "rejected" | "in_progress" | "completed";
      projectId: string;
    }) => {
      const updates: Record<string, unknown> = { status };
      
      if (status === "accepted") {
        updates.accepted_at = new Date().toISOString();
      }

      const { data, error } = await supabase
        .from("test_applications")
        .update(updates)
        .eq("id", applicationId)
        .select()
        .single();

      if (error) throw error;
      return { application: data, projectId };
    },
    onSuccess: ({ projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["project-applications", projectId] });
      queryClient.invalidateQueries({ queryKey: ["test-applications"] });
    },
  });
}
