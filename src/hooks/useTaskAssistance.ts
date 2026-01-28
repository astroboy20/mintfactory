import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface TaskAssistanceParams {
  taskId: string;
  taskTitle: string;
  taskCategory: string;
  projectName: string;
  projectDescription?: string;
  projectType: "new_idea" | "stuck_product";
}

interface TaskAssistanceResponse {
  assistance: string;
  taskTitle: string;
  projectName: string;
}

export function useTaskAssistance() {
  return useMutation({
    mutationFn: async ({
      taskTitle,
      taskCategory,
      projectName,
      projectDescription,
      projectType,
    }: TaskAssistanceParams): Promise<TaskAssistanceResponse> => {
      const { data, error } = await supabase.functions.invoke("assist-task", {
        body: {
          taskTitle,
          taskCategory,
          projectName,
          projectDescription,
          projectType,
        },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      return data as TaskAssistanceResponse;
    },
  });
}
