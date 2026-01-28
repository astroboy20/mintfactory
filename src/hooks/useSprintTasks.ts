import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesUpdate } from "@/integrations/supabase/types";

export type SprintTask = Tables<"sprint_tasks">;

export function useSprintTasks(projectId: string | undefined) {
  return useQuery({
    queryKey: ["sprint_tasks", projectId],
    queryFn: async () => {
      if (!projectId) return [];
      
      const { data, error } = await supabase
        .from("sprint_tasks")
        .select("*")
        .eq("project_id", projectId)
        .order("order_index", { ascending: true });

      if (error) throw error;
      return data as SprintTask[];
    },
    enabled: !!projectId,
  });
}

// Helper function to calculate mint score based on task completion
async function updateProjectMintScore(projectId: string) {
  // Get all tasks for the project
  const { data: tasks, error: tasksError } = await supabase
    .from("sprint_tasks")
    .select("status")
    .eq("project_id", projectId);

  if (tasksError || !tasks || tasks.length === 0) return;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === "completed").length;
  
  // Calculate mint score (0-100)
  const progressPercentage = Math.round((completedTasks / totalTasks) * 100);
  // Mint score has bonus points for higher completion rates
  const mintScore = Math.min(100, Math.round(progressPercentage * 1.1));

  // Update the project
  const { error: updateError } = await supabase
    .from("projects")
    .update({ 
      mint_score: mintScore,
      progress_percentage: progressPercentage 
    })
    .eq("id", projectId);

  if (updateError) {
    console.error("Failed to update project mint score:", updateError);
  }
}

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      taskId, 
      status, 
      projectId 
    }: { 
      taskId: string; 
      status: "pending" | "in_progress" | "completed"; 
      projectId: string;
    }) => {
      const updates: TablesUpdate<"sprint_tasks"> = { status };
      
      if (status === "completed") {
        updates.completed_at = new Date().toISOString();
      } else {
        updates.completed_at = null;
      }

      const { data, error } = await supabase
        .from("sprint_tasks")
        .update(updates)
        .eq("id", taskId)
        .select()
        .single();

      if (error) throw error;

      // Update the project's mint score
      await updateProjectMintScore(projectId);

      return { task: data, projectId };
    },
    onSuccess: ({ projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["sprint_tasks", projectId] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["investor-projects"] });
    },
  });
}

export function useCreateSprintTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (task: {
      project_id: string;
      title: string;
      description?: string;
      category: string;
      estimated_time?: string;
      order_index?: number;
    }) => {
      const { data, error } = await supabase
        .from("sprint_tasks")
        .insert(task)
        .select()
        .single();

      if (error) throw error;

      // Update mint score after adding new task
      await updateProjectMintScore(task.project_id);

      return data as SprintTask;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["sprint_tasks", data.project_id] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project", data.project_id] });
    },
  });
}
