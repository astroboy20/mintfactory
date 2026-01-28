import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export function useVettingNotifications() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) return;

    // Subscribe to task_submissions changes for real-time vetting updates
    const channel = supabase
      .channel("vetting-notifications")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "task_submissions",
          filter: `founder_id=eq.${user.id}`,
        },
        (payload) => {
          const newData = payload.new as {
            status: string;
            reviewer_feedback: string | null;
            reviewed_at: string | null;
          };
          
          // Only show notification if status changed to a vetting result
          if (newData.reviewed_at && newData.status) {
            if (newData.status === "approved") {
              toast({
                title: "Task Approved! 🎉",
                description: newData.reviewer_feedback || "Your submission has been approved by MintFactory AI.",
              });
            } else if (newData.status === "revision_needed") {
              toast({
                title: "Revision Requested",
                description: newData.reviewer_feedback || "Please review the feedback and resubmit.",
                variant: "destructive",
              });
            } else if (newData.status === "rejected") {
              toast({
                title: "Submission Rejected",
                description: newData.reviewer_feedback || "Please review the feedback.",
                variant: "destructive",
              });
            }
            
            // Invalidate related queries to refresh data
            queryClient.invalidateQueries({ queryKey: ["sprint-tasks"] });
            queryClient.invalidateQueries({ queryKey: ["projects"] });
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, toast, queryClient]);
}
