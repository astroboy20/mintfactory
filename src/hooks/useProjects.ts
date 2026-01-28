import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

export type Project = Tables<"projects">;
export type ProjectInsert = TablesInsert<"projects">;

// Default tasks based on project type
const getDefaultTasks = (projectType: "new_idea" | "stuck_product") => {
  const commonTasks = [
    { title: "Define target audience", category: "Research", estimated_time: "2 hours", order_index: 1 },
    { title: "Create user personas", category: "Research", estimated_time: "3 hours", order_index: 2 },
    { title: "Identify key competitors", category: "Research", estimated_time: "2 hours", order_index: 3 },
    { title: "Define unique value proposition", category: "Strategy", estimated_time: "2 hours", order_index: 4 },
    { title: "Create landing page mockup", category: "Design", estimated_time: "4 hours", order_index: 5 },
    { title: "Set up feedback collection", category: "Validation", estimated_time: "1 hour", order_index: 6 },
    { title: "Recruit 5 beta testers", category: "Validation", estimated_time: "3 hours", order_index: 7 },
    { title: "Conduct user interviews", category: "Validation", estimated_time: "4 hours", order_index: 8 },
    { title: "Analyze feedback patterns", category: "Analysis", estimated_time: "2 hours", order_index: 9 },
    { title: "Define MVP features", category: "Strategy", estimated_time: "3 hours", order_index: 10 },
  ];

  if (projectType === "new_idea") {
    return [
      ...commonTasks,
      { title: "Validate problem hypothesis", category: "Validation", estimated_time: "4 hours", order_index: 11 },
      { title: "Create problem-solution pitch", category: "Strategy", estimated_time: "2 hours", order_index: 12 },
    ];
  } else {
    // stuck_product
    return [
      ...commonTasks,
      { title: "Identify product bottlenecks", category: "Analysis", estimated_time: "3 hours", order_index: 11 },
      { title: "Survey existing users", category: "Validation", estimated_time: "4 hours", order_index: 12 },
      { title: "Prioritize feature improvements", category: "Strategy", estimated_time: "2 hours", order_index: 13 },
    ];
  }
};

export function useProjects() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["projects", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("founder_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Project[];
    },
    enabled: !!user,
  });
}

export function useInvestorProjects() {
  return useQuery({
    queryKey: ["investor-projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("is_investor_unlocked", true)
        .gte("mint_score", 60)
        .order("mint_score", { ascending: false });

      if (error) throw error;
      return data as Project[];
    },
  });
}

export function useProject(projectId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["project", projectId],
    queryFn: async () => {
      if (!user || !projectId) return null;
      
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", projectId)
        .single();

      if (error) throw error;
      return data as Project;
    },
    enabled: !!user && !!projectId,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (project: Omit<ProjectInsert, "founder_id">) => {
      if (!user) throw new Error("Not authenticated");

      // Create the project
      const { data, error } = await supabase
        .from("projects")
        .insert({
          ...project,
          founder_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      // Auto-generate default sprint tasks
      const projectType = project.project_type || "new_idea";
      const defaultTasks = getDefaultTasks(projectType);
      
      const tasksToInsert = defaultTasks.map(task => ({
        project_id: data.id,
        title: task.title,
        category: task.category,
        estimated_time: task.estimated_time,
        order_index: task.order_index,
        status: "pending" as const,
      }));

      const { error: tasksError } = await supabase
        .from("sprint_tasks")
        .insert(tasksToInsert);

      if (tasksError) {
        console.error("Failed to create default tasks:", tasksError);
        // Don't throw - project was created successfully
      }

      return data as Project;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Project> & { id: string }) => {
      const { data, error } = await supabase
        .from("projects")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Project;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project", data.id] });
      queryClient.invalidateQueries({ queryKey: ["investor-projects"] });
    },
  });
}
