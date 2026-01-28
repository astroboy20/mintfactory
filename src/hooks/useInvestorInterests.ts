import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface InvestorInterest {
  id: string;
  investor_id: string;
  project_id: string;
  interest_level: "interested" | "highly_interested" | "contacted";
  notes: string | null;
  created_at: string;
}

export function useProjectInvestorInterests(projectId: string | undefined) {
  return useQuery({
    queryKey: ["investor_interests", "project", projectId],
    queryFn: async () => {
      if (!projectId) return [];

      const { data, error } = await supabase
        .from("investor_interests")
        .select("*")
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as InvestorInterest[];
    },
    enabled: !!projectId,
  });
}

export function useMyInvestorInterests() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["investor_interests", "my", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("investor_interests")
        .select("*")
        .eq("investor_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as InvestorInterest[];
    },
    enabled: !!user,
  });
}

export function useAddInvestorInterest() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      projectId,
      interestLevel = "interested",
      notes,
    }: {
      projectId: string;
      interestLevel?: "interested" | "highly_interested" | "contacted";
      notes?: string;
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("investor_interests")
        .insert({
          investor_id: user.id,
          project_id: projectId,
          interest_level: interestLevel,
          notes,
        })
        .select()
        .single();

      if (error) throw error;
      return data as InvestorInterest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investor_interests"] });
    },
  });
}

export function useUpdateInvestorInterest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      interestLevel,
      notes,
    }: {
      id: string;
      interestLevel?: "interested" | "highly_interested" | "contacted";
      notes?: string;
    }) => {
      const updates: Record<string, string | undefined> = {};
      if (interestLevel) updates.interest_level = interestLevel;
      if (notes !== undefined) updates.notes = notes;

      const { data, error } = await supabase
        .from("investor_interests")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as InvestorInterest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investor_interests"] });
    },
  });
}

export function useRemoveInvestorInterest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("investor_interests")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investor_interests"] });
    },
  });
}
