import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSubmitTaskForReview } from "@/hooks/useTaskSubmissions";
import { useToast } from "@/hooks/use-toast";
import {
  Send,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  FileCheck,
} from "lucide-react";

interface SubmitTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: {
    id: string;
    title: string;
    category: string;
    ai_assistance?: string | null;
    founder_notes?: string | null;
  } | null;
  projectId: string;
  projectName: string;
  projectDescription: string | null;
  onSuccess?: () => void;
}

export function SubmitTaskDialog({
  open,
  onOpenChange,
  task,
  projectId,
  projectName,
  projectDescription,
  onSuccess,
}: SubmitTaskDialogProps) {
  const [founderNotes, setFounderNotes] = useState(task?.founder_notes || "");
  const { toast } = useToast();
  const submitTask = useSubmitTaskForReview();

  const handleSubmit = async () => {
    if (!task) return;

    try {
      const result = await submitTask.mutateAsync({
        taskId: task.id,
        projectId,
        taskTitle: task.title,
        taskCategory: task.category,
        aiAssistance: task.ai_assistance || null,
        founderNotes: founderNotes || null,
        projectName,
        projectDescription,
      });
      
      // Show feedback based on AI vetting result
      if (result.vetResult?.decision === "approved") {
        toast({
          title: "Task Approved! 🎉",
          description: `Your submission was approved. +${result.vetResult.mintScoreImpact || 0} Mint Score`,
        });
      } else if (result.vetResult?.decision === "revision_needed") {
        toast({
          title: "Revision Requested",
          description: result.vetResult.feedback || "Please review the feedback and resubmit.",
          variant: "destructive",
        });
      } else if (result.vetResult?.decision === "rejected") {
        toast({
          title: "Submission Rejected",
          description: result.vetResult.feedback || "Please review the feedback and try again.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Task submitted for review!",
          description: "MintFactory AI is vetting your submission.",
        });
      }
      
      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission failed",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary">{task.category}</Badge>
            <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20">
              <FileCheck className="w-3 h-3 mr-1" />
              Submit for Vetting
            </Badge>
          </div>
          <DialogTitle className="text-xl">{task.title}</DialogTitle>
          <DialogDescription>
            Submit this task to MintFactory for review. Our vetting process ensures quality and prevents gaming the system.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0 flex flex-col gap-4">
          <Alert className="border-amber-500/30 bg-amber-500/5">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-sm">
              <strong>Why vetting matters:</strong> MintFactory reviews submissions to ensure founders complete genuine work. 
              This builds trust with testers and investors, making your Mint Score truly valuable.
            </AlertDescription>
          </Alert>

          {task.ai_assistance && (
            <div className="space-y-2">
              <h4 className="font-semibold text-sm text-muted-foreground">
                AI ASSISTANCE PROVIDED
              </h4>
              <ScrollArea className="h-32 border rounded-lg p-3 bg-muted/30">
                <div className="whitespace-pre-wrap text-sm text-muted-foreground">
                  {task.ai_assistance.slice(0, 500)}...
                </div>
              </ScrollArea>
            </div>
          )}

          <div className="space-y-2">
            <h4 className="font-semibold text-sm text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              YOUR WORK (Required)
            </h4>
            <Textarea
              placeholder="Describe the work you completed for this task. Include your research, findings, decisions, and any additional content you created beyond the AI assistance..."
              value={founderNotes}
              onChange={(e) => setFounderNotes(e.target.value)}
              rows={6}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              Be specific about what you added, modified, or validated. This helps MintFactory verify genuine effort.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="founder"
            onClick={handleSubmit}
            disabled={!founderNotes.trim() || submitTask.isPending}
          >
            {submitTask.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Submit for Review
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
