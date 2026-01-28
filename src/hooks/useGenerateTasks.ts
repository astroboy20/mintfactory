import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface GeneratedTask {
  title: string;
  description: string;
  category: string;
  estimated_time: string;
  order_index: number;
}

export function useGenerateTasks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      projectId,
      projectName,
      projectDescription,
      projectType,
      category,
    }: {
      projectId: string;
      projectName: string;
      projectDescription?: string;
      projectType: "new_idea" | "stuck_product";
      category?: string;
    }) => {
      // Call the edge function to generate tasks
      const { data, error } = await supabase.functions.invoke("generate-tasks", {
        body: {
          projectName,
          projectDescription,
          projectType,
          category,
        },
      });

      if (error) throw error;

      const tasks = data.tasks as GeneratedTask[];

      // Delete existing tasks for this project
      await supabase
        .from("sprint_tasks")
        .delete()
        .eq("project_id", projectId);

      // Insert new tasks
      const tasksToInsert = tasks.map((task) => ({
        project_id: projectId,
        title: task.title,
        description: task.description,
        category: task.category,
        estimated_time: task.estimated_time,
        order_index: task.order_index,
        status: "pending" as const,
      }));

      const { error: insertError } = await supabase
        .from("sprint_tasks")
        .insert(tasksToInsert);

      if (insertError) throw insertError;

      return tasks;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["sprint_tasks", variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}
