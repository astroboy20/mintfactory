import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import type { Tables, Enums } from "@/integrations/supabase/types";

export type TestApplication = Tables<"test_applications">;
export type TestStatus = Enums<"test_status">;

export function useMyTestApplications() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["my_test_applications", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("test_applications")
        .select(`
          *,
          project:projects(id, name, description, category, mint_score)
        `)
        .eq("tester_id", user.id)
        .order("applied_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useTestApplications(projectId: string | undefined) {
  return useQuery({
    queryKey: ["test_applications", projectId],
    queryFn: async () => {
      if (!projectId) return [];

      const { data, error } = await supabase
        .from("test_applications")
        .select("*")
        .eq("project_id", projectId)
        .order("applied_at", { ascending: false });

      if (error) throw error;
      return data as TestApplication[];
    },
    enabled: !!projectId,
  });
}

export function useAvailableProjectsForTesting() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["available_projects_for_testing", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      // Get projects that are community unlocked
      const { data: projects, error } = await supabase
        .from("projects")
        .select("*")
        .eq("is_community_unlocked", true);

      if (error) throw error;

      // Get user's existing applications
      const { data: applications } = await supabase
        .from("test_applications")
        .select("project_id")
        .eq("tester_id", user.id);

      const appliedProjectIds = new Set(applications?.map(a => a.project_id) ?? []);
      
      // Filter out projects user has already applied to or owns
      return projects.filter(p => 
        !appliedProjectIds.has(p.id) && p.founder_id !== user.id
      );
    },
    enabled: !!user,
  });
}

export function useApplyToTest() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (projectId: string) => {
      if (!user) throw new Error("Not authenticated");

      // Insert application - default to "applied" status
      // The project settings for auto_accept should be checked server-side or via trigger
      const { error } = await supabase
        .from("test_applications")
        .insert({
          project_id: projectId,
          tester_id: user.id,
          status: "applied",
        });

      if (error) throw error;
      
      return { autoAccepted: false };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my_test_applications"] });
      queryClient.invalidateQueries({ queryKey: ["available_projects_for_testing"] });
    },
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      applicationId, 
      status,
      scoreEarned 
    }: { 
      applicationId: string; 
      status: TestStatus;
      scoreEarned?: number;
    }) => {
      const updates: Partial<TestApplication> = { status };
      
      if (status === "accepted") {
        updates.accepted_at = new Date().toISOString();
      } else if (status === "completed") {
        updates.completed_at = new Date().toISOString();
        if (scoreEarned) updates.score_earned = scoreEarned;
      }

      const { error } = await supabase
        .from("test_applications")
        .update(updates)
        .eq("id", applicationId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my_test_applications"] });
    },
  });
}
